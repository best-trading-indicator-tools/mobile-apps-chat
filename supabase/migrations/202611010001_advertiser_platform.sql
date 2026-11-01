begin;
create table public.advertiser_accounts (
 id uuid primary key default gen_random_uuid(), name text not null check(length(name) between 1 and 100),
 domain text not null unique, created_at timestamptz not null default now()
);
create table public.advertiser_members (
 account_id uuid not null references public.advertiser_accounts on delete cascade,
 email text not null check(email=lower(email)), primary key(account_id,email)
);
create table public.advertiser_admins (email text primary key check(email=lower(email)));
create table public.advertiser_campaigns (
 id text primary key, account_id uuid not null references public.advertiser_accounts,
 brand text not null, headline text not null, description text not null, destination_url text not null,
 status text not null check(status in ('active','paused','pending')), stripe_customer_id text,
 updated_at timestamptz not null default now()
);
create table public.advertiser_events (
 nonce uuid not null, kind text not null check(kind in ('impression','click','delivery')),
 campaign_id text not null references public.advertiser_campaigns,
 source text not null check(source in ('website','assistant')),
 created_at timestamptz not null default now(), primary key(nonce,kind),
 check((kind='impression' and source='website') or kind in ('click','delivery'))
);
create index advertiser_events_campaign_date on public.advertiser_events(campaign_id,created_at);
create table public.advertiser_invoices (
 id text primary key, account_id uuid not null references public.advertiser_accounts,
 amount_cents bigint not null check(amount_cents>=0), currency text not null check(currency='usd'),
 period_start timestamptz not null, period_end timestamptz not null check(period_end>period_start),
 updated_at timestamptz not null default now()
);
create function public.advertiser_is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(select 1 from public.advertiser_admins where email=lower(auth.jwt()->>'email'))
$$;
create function public.advertiser_has_access(account uuid) returns boolean language sql stable security definer set search_path='' as $$
 select public.advertiser_is_admin() or (auth.uid() is not null and exists(select 1 from public.advertiser_members where account_id=account and email=lower(auth.jwt()->>'email')))
$$;
alter table public.advertiser_accounts enable row level security;
alter table public.advertiser_members enable row level security;
alter table public.advertiser_admins enable row level security;
alter table public.advertiser_campaigns enable row level security;
alter table public.advertiser_events enable row level security;
alter table public.advertiser_invoices enable row level security;
create policy account_read on public.advertiser_accounts for select to authenticated using(public.advertiser_has_access(id));
create policy member_read on public.advertiser_members for select to authenticated using(public.advertiser_is_admin() or email=lower(auth.jwt()->>'email'));
create policy admin_read on public.advertiser_admins for select to authenticated using(email=lower(auth.jwt()->>'email'));
create policy campaign_read on public.advertiser_campaigns for select to authenticated using(public.advertiser_has_access(account_id));
create policy invoice_read on public.advertiser_invoices for select to authenticated using(public.advertiser_has_access(account_id));
-- Raw events have no client policy: reports expose aggregates, never browsing histories.
revoke all on public.advertiser_accounts,public.advertiser_members,public.advertiser_admins,public.advertiser_campaigns,public.advertiser_events,public.advertiser_invoices from anon,authenticated;
grant select on public.advertiser_accounts,public.advertiser_members,public.advertiser_admins,public.advertiser_campaigns,public.advertiser_invoices to authenticated;
grant all on public.advertiser_accounts,public.advertiser_members,public.advertiser_admins,public.advertiser_campaigns,public.advertiser_events,public.advertiser_invoices to service_role;
create function public.advertiser_report(account uuid, start_date date, end_date date)
returns table(day date, impressions bigint, clicks bigint, deliveries bigint, assistant_clicks bigint, spend_cents numeric)
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.advertiser_has_access(account) then raise exception 'Forbidden' using errcode='42501'; end if;
 if end_date<start_date or end_date-start_date>365 then raise exception 'Invalid date range'; end if;
 return query
 with days as (select generate_series(start_date::timestamp,end_date::timestamp,'1 day')::date as d),
 counts as (
 select (e.created_at at time zone 'UTC')::date as d,
 count(*) filter(where e.kind='impression') as impressions,
 count(*) filter(where e.kind='click' and e.source='website') as clicks,
 count(*) filter(where e.kind='delivery') as deliveries,
 count(*) filter(where e.kind='click' and e.source='assistant') as assistant_clicks
 from public.advertiser_events e join public.advertiser_campaigns c on c.id=e.campaign_id
 where c.account_id=account and e.created_at>=start_date::timestamp at time zone 'UTC'
 and e.created_at<(end_date+1)::timestamp at time zone 'UTC' group by 1
 )
 select days.d,coalesce(counts.impressions,0),coalesce(counts.clicks,0),coalesce(counts.deliveries,0),coalesce(counts.assistant_clicks,0),
 coalesce((select sum(i.amount_cents * greatest(0,extract(epoch from (least(i.period_end,(days.d+1)::timestamp at time zone 'UTC')-greatest(i.period_start,days.d::timestamp at time zone 'UTC')))) / extract(epoch from(i.period_end-i.period_start)))
 from public.advertiser_invoices i where i.account_id=account and i.period_start<(days.d+1)::timestamp at time zone 'UTC' and i.period_end>days.d::timestamp at time zone 'UTC'),0)
 from days left join counts on counts.d=days.d order by days.d;
end $$;
revoke all on function public.advertiser_report(uuid,date,date),public.advertiser_is_admin(),public.advertiser_has_access(uuid) from public,anon;
grant execute on function public.advertiser_report(uuid,date,date),public.advertiser_is_admin(),public.advertiser_has_access(uuid) to authenticated,service_role;
insert into public.advertiser_admins(email) values('daveatt.attias@gmail.com');
commit;
