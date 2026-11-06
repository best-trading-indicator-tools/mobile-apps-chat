-- Use a non-retryable HTTP conflict. Never return private existing records on idempotent saves.
begin;
create or replace function public.sauce_save_product(product_id text, expected_version integer, product_profile jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare existing public.sauce_products; saved public.sauce_products;
begin
 if auth.uid() is null or (auth.jwt()->>'client_id') is not null then raise exception 'Forbidden' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 select * into existing from public.sauce_products where user_id=auth.uid() and id=product_id for update;
 if coalesce(existing.version,0)<>expected_version then raise exception 'Product changed' using errcode='PT409'; end if;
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

create or replace function public.sauce_mcp_save_experiment(product_id text, experiment jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare existing public.sauce_products; records jsonb; record jsonb; prior jsonb;
begin
 if auth.uid() is null then raise exception 'Forbidden' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 select * into existing from public.sauce_products where user_id=auth.uid() and id=product_id and deleted_at is null for update;
 if existing.id is null then raise exception 'Product unavailable'; end if;
 if coalesce(experiment->>'id','') !~ '^[A-Za-z0-9_-]{1,100}$' or coalesce(length(experiment->>'title'),0) not between 1 and 120 then raise exception 'Invalid test'; end if;
 if coalesce(experiment->>'reviewOn','')<>'' and (experiment->>'reviewOn' !~ '^\d{4}-\d{2}-\d{2}$' or (experiment->>'reviewOn')::date::text<>experiment->>'reviewOn') then raise exception 'Invalid review date'; end if;
 records:=coalesce(existing.profile->'memories','[]');
 select value into prior from jsonb_array_elements(records) where value->>'id'=experiment->>'id';
 if prior is not null then return jsonb_build_object('id',experiment->>'id','alreadyExists',true); end if;
 if jsonb_array_length(records)>=20 then raise exception 'Twenty memory limit'; end if;
 record:=jsonb_build_object('id',experiment->>'id','kind','experiment','title',left(experiment->>'title',120),'detail',left(coalesce(experiment->>'detail',''),1200),'status','planned','outcome','','evidence',left(coalesce(experiment->>'evidence',''),600),'metric',left(coalesce(experiment->>'metric',''),300),'baseline',left(coalesce(experiment->>'baseline',''),300),'reviewOn',coalesce(experiment->>'reviewOn',''),'observedOn','','confirmedAt',now(),'sourceReply',left(coalesce(experiment->>'sourceReply',''),4000),'mentorSlug',left(coalesce(experiment->>'mentorSlug',''),100));
 update public.sauce_products set profile=jsonb_set(jsonb_set(profile,'{memories}',records||jsonb_build_array(record)),'{updatedAt}',to_jsonb(now())),version=version+1,updated_at=now() where user_id=auth.uid() and id=product_id;
 return jsonb_build_object('id',record->>'id','status','planned','created',true);
end $$;

commit;
