begin;
create table public.sauce_test_assets(
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 product_id text not null, memory_id text not null, stage text not null check(stage in ('before','after')),
 name text not null check(length(name) between 1 and 160), path text not null unique, created_at timestamptz not null default now(),
 foreign key(user_id,product_id) references public.sauce_products(user_id,id) on delete cascade
);
alter table public.sauce_test_assets enable row level security;
revoke all on public.sauce_test_assets from anon,authenticated;
grant select on public.sauce_test_assets to authenticated;
grant all on public.sauce_test_assets to service_role;
create policy owner_read on public.sauce_test_assets for select to authenticated using(user_id=auth.uid() and (auth.jwt()->>'client_id') is null);
create function public.sauce_reserve_test_asset(product_id text,memory_id text,stage text,filename text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare asset_id uuid := gen_random_uuid(); result public.sauce_test_assets;
begin
 if auth.uid() is null or (auth.jwt()->>'client_id') is not null then raise exception 'Forbidden' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 if not exists(select 1 from public.sauce_products p where p.user_id=auth.uid() and p.id=product_id and p.deleted_at is null and exists(select 1 from jsonb_array_elements(coalesce(p.profile->'memories','[]')) m where m->>'id'=memory_id)) then raise exception 'Save the test first'; end if;
 if (select count(*) from public.sauce_test_assets a where a.user_id=auth.uid() and a.product_id=sauce_reserve_test_asset.product_id and a.memory_id=sauce_reserve_test_asset.memory_id)>=6 or (select count(*) from public.sauce_test_assets where user_id=auth.uid())>=120 then raise exception 'Asset limit reached'; end if;
 insert into public.sauce_test_assets(id,user_id,product_id,memory_id,stage,name,path) values(asset_id,auth.uid(),product_id,memory_id,stage,left(filename,160),auth.uid()::text||'/'||asset_id::text||'.jpg') returning * into result;
 return to_jsonb(result);
end $$;
revoke all on function public.sauce_reserve_test_asset(text,text,text,text) from public,anon;
grant execute on function public.sauce_reserve_test_asset(text,text,text,text) to authenticated;
commit;
