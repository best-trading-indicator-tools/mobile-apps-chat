begin;
create table public.sauce_products (
 user_id uuid not null references auth.users(id) on delete cascade,
 id text not null check(id ~ '^[A-Za-z0-9_-]{1,100}$'),
 profile jsonb not null check(jsonb_typeof(profile)='object' and octet_length(profile::text)<=220000),
 version integer not null default 1 check(version>0),
 updated_at timestamptz not null default now(), deleted_at timestamptz,
 primary key(user_id,id)
);
alter table public.sauce_products enable row level security;
revoke all on public.sauce_products from anon,authenticated;
grant select on public.sauce_products to authenticated;
grant all on public.sauce_products to service_role;
create policy owner_read on public.sauce_products for select to authenticated using(user_id=auth.uid() and (auth.jwt()->>'client_id') is null);
create function public.sauce_save_product(product_id text, expected_version integer, product_profile jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare existing public.sauce_products; saved public.sauce_products;
begin
 if auth.uid() is null or (auth.jwt()->>'client_id') is not null then raise exception 'Forbidden' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 select * into existing from public.sauce_products where user_id=auth.uid() and id=product_id for update;
 if coalesce(existing.version,0)<>expected_version then raise exception 'Product changed' using errcode='40001'; end if;
 if product_profile is null then
  if existing.id is null then raise exception 'Missing product'; end if;
  update public.sauce_products set deleted_at=now(),version=version+1,updated_at=now() where user_id=auth.uid() and id=product_id returning * into saved;
 else
  if product_profile->>'id' is distinct from product_id or coalesce(length(product_profile->>'name'),0) not between 1 and 160 or jsonb_array_length(coalesce(product_profile->'memories','[]'))>20 then raise exception 'Invalid profile'; end if;
  if (existing.id is null or existing.deleted_at is not null) and (select count(*) from public.sauce_products where user_id=auth.uid() and deleted_at is null)>=10 then raise exception 'Ten product limit'; end if;
  insert into public.sauce_products(user_id,id,profile,version) values(auth.uid(),product_id,product_profile,coalesce(existing.version,0)+1)
  on conflict(user_id,id) do update set profile=excluded.profile,version=excluded.version,updated_at=now(),deleted_at=null returning * into saved;
 end if;
 return jsonb_build_object('id',saved.id,'profile',saved.profile,'version',saved.version,'deleted_at',saved.deleted_at);
end $$;
revoke all on function public.sauce_save_product(text,integer,jsonb) from public,anon;
grant execute on function public.sauce_save_product(text,integer,jsonb) to authenticated;

-- Delegated assistants get a narrow RPC surface, not direct access to profile notes, assets or billing.
create function public.sauce_mcp_products() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',profile->>'name')), '[]') from public.sauce_products where user_id=auth.uid() and deleted_at is null
$$;
create function public.sauce_mcp_save_experiment(product_id text, experiment jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare existing public.sauce_products; records jsonb; record jsonb; prior jsonb;
begin
 if auth.uid() is null then raise exception 'Forbidden' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 select * into existing from public.sauce_products where user_id=auth.uid() and id=product_id and deleted_at is null for update;
 if existing.id is null then raise exception 'Product unavailable'; end if;
 if coalesce(experiment->>'id','') !~ '^[A-Za-z0-9_-]{1,100}$' or coalesce(length(experiment->>'title'),0) not between 1 and 120 then raise exception 'Invalid test'; end if;
 records:=coalesce(existing.profile->'memories','[]');
 select value into prior from jsonb_array_elements(records) where value->>'id'=experiment->>'id';
 if prior is not null then return prior; end if;
 if jsonb_array_length(records)>=20 then raise exception 'Twenty memory limit'; end if;
 record:=jsonb_build_object('id',experiment->>'id','kind','experiment','title',left(experiment->>'title',120),'detail',left(coalesce(experiment->>'detail',''),1200),'status','planned','outcome','','evidence',left(coalesce(experiment->>'evidence',''),600),'metric',left(coalesce(experiment->>'metric',''),300),'baseline',left(coalesce(experiment->>'baseline',''),300),'reviewOn',coalesce(experiment->>'reviewOn',''),'observedOn','','confirmedAt',now(),'sourceReply',left(coalesce(experiment->>'sourceReply',''),4000),'mentorSlug',left(coalesce(experiment->>'mentorSlug',''),100));
 update public.sauce_products set profile=jsonb_set(jsonb_set(profile,'{memories}',records||jsonb_build_array(record)),'{updatedAt}',to_jsonb(now())),version=version+1,updated_at=now() where user_id=auth.uid() and id=product_id;
 return record;
end $$;
revoke all on function public.sauce_mcp_products(), public.sauce_mcp_save_experiment(text,jsonb) from public,anon;
grant execute on function public.sauce_mcp_products(), public.sauce_mcp_save_experiment(text,jsonb) to authenticated;

-- Keep OAuth tokens out of existing advertiser data, including SECURITY DEFINER reporting functions.
create or replace function public.advertiser_is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select (auth.jwt()->>'client_id') is null and auth.uid() is not null and exists(select 1 from public.advertiser_admins where email=lower(auth.jwt()->>'email'))
$$;
create or replace function public.advertiser_has_access(account uuid) returns boolean language sql stable security definer set search_path='' as $$
 select (auth.jwt()->>'client_id') is null and (public.advertiser_is_admin() or (auth.uid() is not null and exists(select 1 from public.advertiser_members where account_id=account and email=lower(auth.jwt()->>'email') and revoked_at is null)))
$$;
create policy no_oauth_members on public.advertiser_members as restrictive for all to authenticated using((auth.jwt()->>'client_id') is null);
create policy no_oauth_admins on public.advertiser_admins as restrictive for all to authenticated using((auth.jwt()->>'client_id') is null);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('sauce-test-assets','sauce-test-assets',false,2000000,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
create policy test_asset_read on storage.objects for select to authenticated using(bucket_id='sauce-test-assets' and (storage.foldername(name))[1]=auth.uid()::text and (auth.jwt()->>'client_id') is null);
-- Uploads are performed by the bounded website endpoint after verifying ownership; no direct client writes.
commit;
