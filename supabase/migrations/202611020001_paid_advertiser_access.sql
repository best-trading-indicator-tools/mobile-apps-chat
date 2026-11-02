begin;
-- A website entered at Checkout is not proof of ownership. Stripe customers,
-- including different customers advertising the same URL, get isolated accounts.
alter table public.advertiser_accounts add column stripe_customer_id text unique
 check(stripe_customer_id ~ '^cus_[A-Za-z0-9]+$');
alter table public.advertiser_accounts drop constraint advertiser_accounts_domain_key;
create index advertiser_accounts_domain on public.advertiser_accounts(domain);
-- Preserve only unambiguous legacy bindings. Never infer ownership from a domain.
with bindings as (
 select account_id, min(stripe_customer_id) as customer
 from public.advertiser_campaigns
 group by account_id having count(distinct stripe_customer_id)=1
), unique_bindings as (
 select customer from bindings group by customer having count(*)=1
)
update public.advertiser_accounts a set stripe_customer_id=b.customer
from bindings b join unique_bindings u on u.customer=b.customer where a.id=b.account_id;

alter table public.advertiser_members add column revoked_at timestamptz;
create or replace function public.advertiser_has_access(account uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select public.advertiser_is_admin() or (auth.uid() is not null and exists(
 select 1 from public.advertiser_members where account_id=account
 and email=lower(auth.jwt()->>'email') and revoked_at is null))
$$;

-- One transaction for retry-safe fulfillment. The server verifies the Stripe
-- payment first. Replaying a webhook never restores an owner's revoked access.
create function public.advertiser_apply_paid_checkout(
 customer text, buyer_email text, company text, website text,
 campaign jsonb, placeholder boolean
) returns table(account_id uuid, access_granted boolean)
language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 if customer !~ '^cus_[A-Za-z0-9]+$' or buyer_email<>lower(buyer_email)
 or length(buyer_email)>254 or buyer_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
 or campaign->>'id' !~ '^prod_[A-Za-z0-9_]+$' then raise exception 'Invalid checkout binding'; end if;
 insert into public.advertiser_accounts(name,domain,stripe_customer_id)
 values(company,website,customer)
 on conflict(stripe_customer_id) do update set name=excluded.name,domain=excluded.domain
 returning id into target;
 if exists(select 1 from public.advertiser_campaigns c where c.id=campaign->>'id'
 and (c.account_id<>target or c.stripe_customer_id is distinct from customer))
 then raise exception 'Campaign customer mismatch'; end if;
 insert into public.advertiser_campaigns(id,account_id,brand,headline,description,destination_url,status,stripe_customer_id)
 values(campaign->>'id',target,campaign->>'brand',campaign->>'headline',campaign->>'description',campaign->>'url',campaign->>'status',customer)
 on conflict(id) do update set brand=excluded.brand,headline=excluded.headline,
 description=excluded.description,destination_url=excluded.destination_url,status=excluded.status,updated_at=now()
 where not placeholder;
 insert into public.advertiser_members(account_id,email) values(target,buyer_email)
 on conflict do nothing;
 return query select target, m.revoked_at is null from public.advertiser_members m
 where m.account_id=target and m.email=buyer_email;
end $$;
revoke all on function public.advertiser_apply_paid_checkout(text,text,text,text,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.advertiser_apply_paid_checkout(text,text,text,text,jsonb,boolean) to service_role;
commit;
