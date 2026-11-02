-- Run with the service/management database connection. All fixtures roll back.
begin;
select * from public.advertiser_apply_paid_checkout('cus_accessQA1','buyer1@access-qa.invalid','QA One','shared-qa.invalid',
 '{"id":"prod_accessQA1","brand":"QA","headline":"Pending","description":"Pending","url":"https://shared-qa.invalid","status":"pending"}',true);
select * from public.advertiser_apply_paid_checkout('cus_accessQA2','buyer2@access-qa.invalid','QA Two','shared-qa.invalid',
 '{"id":"prod_accessQA2","brand":"QA","headline":"Pending","description":"Pending","url":"https://shared-qa.invalid","status":"pending"}',true);
select * from public.advertiser_apply_paid_checkout('cus_accessQA1','buyer1@access-qa.invalid','QA One','shared-qa.invalid',
 '{"id":"prod_accessQA1","brand":"QA","headline":"Approved","description":"Approved","url":"https://shared-qa.invalid/?utm_campaign=qa","status":"active"}',false);
select * from public.advertiser_apply_paid_checkout('cus_accessQA1','buyer1@access-qa.invalid','QA One','shared-qa.invalid',
 '{"id":"prod_accessQA1","brand":"QA","headline":"Pending","description":"Pending","url":"https://shared-qa.invalid","status":"pending"}',true);
do $$ begin
 if (select count(*) from public.advertiser_accounts where domain='shared-qa.invalid')<>2 then raise exception 'Domain isolation failed'; end if;
 if (select count(*) from public.advertiser_members where email='buyer1@access-qa.invalid')<>1 then raise exception 'Duplicate member'; end if;
 if (select headline from public.advertiser_campaigns where id='prod_accessQA1')<>'Approved' then raise exception 'Retry overwrote approved creative'; end if;
 if has_function_privilege('anon','public.advertiser_apply_paid_checkout(text,text,text,text,jsonb,boolean)','execute')
 or has_function_privilege('authenticated','public.advertiser_apply_paid_checkout(text,text,text,text,jsonb,boolean)','execute') then raise exception 'Public provisioning access'; end if;
 begin
  perform public.advertiser_apply_paid_checkout('cus_accessQA3','buyer3@access-qa.invalid','QA Three','shared-qa.invalid',
   '{"id":"prod_accessQA1","brand":"QA","headline":"Intrusion","description":"Intrusion","url":"https://shared-qa.invalid","status":"active"}',false);
  raise exception 'Customer mismatch was accepted' using errcode='23514';
 exception when raise_exception then null;
 end;
 if exists(select 1 from public.advertiser_accounts where stripe_customer_id='cus_accessQA3') then raise exception 'Failed checkout was not atomic'; end if;
end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000091","email":"buyer1@access-qa.invalid","role":"authenticated"}',true);
set local role authenticated;
do $$ begin
 if (select count(*) from public.advertiser_accounts)<>1 then raise exception 'Tenant account isolation failed'; end if;
 if (select count(*) from public.advertiser_campaigns)<>1 then raise exception 'Tenant campaign isolation failed'; end if;
 if exists(select 1 from public.advertiser_campaigns where id='prod_accessQA2') then raise exception 'Foreign campaign visible'; end if;
end $$;
reset role;
update public.advertiser_members set revoked_at=now() where email='buyer1@access-qa.invalid';
do $$ declare granted boolean; begin
 select access_granted into granted from public.advertiser_apply_paid_checkout('cus_accessQA1','buyer1@access-qa.invalid','QA One','shared-qa.invalid',
  '{"id":"prod_accessQA1","brand":"QA","headline":"Pending","description":"Pending","url":"https://shared-qa.invalid","status":"pending"}',true);
 if granted then raise exception 'Retry restored revoked membership'; end if;
end $$;
set local role authenticated;
do $$ begin
 if exists(select 1 from public.advertiser_accounts) or exists(select 1 from public.advertiser_campaigns) then raise exception 'Revoked account still visible'; end if;
end $$;
reset role;
select 'Paid access: idempotency, atomicity, tenant isolation, revoked access and RPC privileges passed' as result;
rollback;
