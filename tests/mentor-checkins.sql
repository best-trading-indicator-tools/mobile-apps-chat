-- Run with the service/management database connection after the migrations. All fixtures roll back.
begin;
insert into auth.users(id, email) values ('00000000-0000-4000-8000-0000000000a1','a@checkin-qa.invalid'), ('00000000-0000-4000-8000-0000000000b2','b@checkin-qa.invalid');
insert into public.sauce_products(user_id, id, profile) values ('00000000-0000-4000-8000-0000000000a1', 'prod_qa',
 '{"id":"prod_qa","name":"QA app","memories":[{"id":"test-1","kind":"experiment","title":"Move the price","detail":"","status":"planned","outcome":"","evidence":"","observedOn":"","confirmedAt":"2026-11-01T10:00:00Z","reviewOn":"2026-11-11","metric":"Paid starts"},{"id":"note-1","kind":"decision","title":"Keep annual","detail":"","status":"planned","outcome":"","evidence":"","observedOn":"","confirmedAt":"2026-11-01T10:00:00Z"}]}');

-- Website session for user A.
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}',true);
set local role authenticated;
do $$ declare r jsonb; begin
 r := public.sauce_set_test_checkin('prod_qa','test-1',array['marc-louvion','pieter-levels'],true,true);
 if (r->>'email')::boolean is not true or (r->>'push')::boolean is not true then raise exception 'Opt-in not saved: %', r; end if;
 if not (select email_enabled and push_enabled from public.sauce_checkin_settings) then raise exception 'Per-test opt-in did not record account consent'; end if;
 if (select count(*) from public.sauce_checkins where opted_out_at is null) <> 1 then raise exception 'Owner cannot read its check-in'; end if;
 r := public.sauce_set_test_checkin('prod_qa','test-1',array['marc-louvion'],false,false);
 if (select opted_out_at from public.sauce_checkins) is null then raise exception 'Turning both channels off did not opt out'; end if;
 r := public.sauce_set_test_checkin('prod_qa','test-1',array['marc-louvion'],true,null);
 if (select opted_out_at from public.sauce_checkins) is not null or (select push from public.sauce_checkins) then raise exception 'Re-opt-in or null channel handling failed'; end if;
 begin perform public.sauce_set_test_checkin('prod_qa','test-1',array['Bad Slug'],true,null); raise exception 'Invalid mentor accepted' using errcode='23514';
 exception when raise_exception then null; end;
 begin perform response_token from public.sauce_checkins; raise exception 'Response token readable by the browser' using errcode='23514';
 exception when insufficient_privilege then null; end;
 begin perform public.sauce_claim_checkin_delivery(auth.uid(),'prod_qa','test-1','2026-11-11','review','email'); raise exception 'Browser can claim deliveries' using errcode='23514';
 exception when insufficient_privilege then null; end;
 begin perform public.sauce_checkin_respond(gen_random_uuid(),'improved','', '2026-11-11'); raise exception 'Browser can call token responder' using errcode='23514';
 exception when insufficient_privilege then null; end;
 begin perform public.sauce_apply_test_result(auth.uid(),'prod_qa','test-1','improved','', '2026-11-11'); raise exception 'Internal result writer exposed' using errcode='23514';
 exception when insufficient_privilege then null; end;
 begin perform 1 from public.sauce_checkin_deliveries; raise exception 'Delivery log readable by the browser' using errcode='23514';
 exception when insufficient_privilege then null; end;
end $$;
reset role;

-- User B sees nothing of A's check-ins and cannot record A's result.
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}',true);
set local role authenticated;
do $$ begin
 if exists(select 1 from public.sauce_checkins) or exists(select 1 from public.sauce_checkin_settings) then raise exception 'Cross-account check-in visible'; end if;
 begin perform public.sauce_mcp_record_result('prod_qa','test-1','improved','', '2026-11-11'); raise exception 'Cross-account result recorded' using errcode='23514';
 exception when raise_exception then if sqlerrm <> 'Test unavailable' then raise; end if; end;
end $$;
reset role;

-- A delegated OAuth assistant for A: email only, no push, no direct table reads.
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated","client_id":"qa-client"}',true);
set local role authenticated;
do $$ declare r jsonb; begin
 r := public.sauce_set_test_checkin('prod_qa','test-1',array['marc-louvion'],true,null);
 begin perform public.sauce_set_test_checkin('prod_qa','test-1',array['marc-louvion'],true,true); raise exception 'Delegated push accepted' using errcode='23514';
 exception when insufficient_privilege then null; end;
 if exists(select 1 from public.sauce_checkins) or exists(select 1 from public.sauce_checkin_settings) then raise exception 'Delegated token reads check-in tables'; end if;
 begin perform public.sauce_mcp_record_result('prod_qa','note-1','improved','', '2026-11-11'); raise exception 'Result recorded on a decision' using errcode='23514';
 exception when raise_exception then if sqlerrm <> 'Test unavailable' then raise; end if; end;
 r := public.sauce_mcp_record_result('prod_qa','test-1','running','Live since Monday', '2026-11-06');
 if r->>'status' <> 'running' then raise exception 'Running result not recorded: %', r; end if;
end $$;
reset role;

-- Service role: claim idempotency, retry limits and token answers.
set local role service_role;
do $$ declare first uuid; again uuid; tok uuid; m jsonb; v integer; begin
 first := public.sauce_claim_checkin_delivery('00000000-0000-4000-8000-0000000000a1','prod_qa','test-1','2026-11-11','review','email');
 if first is null then raise exception 'First claim refused'; end if;
 again := public.sauce_claim_checkin_delivery('00000000-0000-4000-8000-0000000000a1','prod_qa','test-1','2026-11-11','review','email');
 if again is not null then raise exception 'Concurrent claim allowed'; end if;
 update public.sauce_checkin_deliveries set status='failed', last_attempt_at=now()-interval '31 minutes' where id=first;
 if public.sauce_claim_checkin_delivery('00000000-0000-4000-8000-0000000000a1','prod_qa','test-1','2026-11-11','review','email') is distinct from first then raise exception 'Retry not allowed after 30 minutes'; end if;
 update public.sauce_checkin_deliveries set status='failed', last_attempt_at=now()-interval '31 minutes' where id=first;
 perform public.sauce_claim_checkin_delivery('00000000-0000-4000-8000-0000000000a1','prod_qa','test-1','2026-11-11','review','email');
 update public.sauce_checkin_deliveries set status='failed', last_attempt_at=now()-interval '31 minutes' where id=first;
 if public.sauce_claim_checkin_delivery('00000000-0000-4000-8000-0000000000a1','prod_qa','test-1','2026-11-11','review','email') is not null then raise exception 'Fourth attempt allowed'; end if;
 if (select attempts from public.sauce_checkin_deliveries where id=first) <> 3 then raise exception 'Attempts not counted'; end if;
 -- A sent delivery is never claimed again; a rescheduled review date is a new delivery.
 again := public.sauce_claim_checkin_delivery('00000000-0000-4000-8000-0000000000a1','prod_qa','test-1','2026-11-11','review','push');
 update public.sauce_checkin_deliveries set status='sent', sent_at=now(), last_attempt_at=now()-interval '2 hours' where id=again;
 if public.sauce_claim_checkin_delivery('00000000-0000-4000-8000-0000000000a1','prod_qa','test-1','2026-11-11','review','push') is not null then raise exception 'Sent delivery reclaimed'; end if;
 if public.sauce_claim_checkin_delivery('00000000-0000-4000-8000-0000000000a1','prod_qa','test-1','2026-11-18','review','push') is null then raise exception 'Rescheduled date blocked'; end if;

 select response_token into tok from public.sauce_checkins;
 select version into v from public.sauce_products where id='prod_qa';
 perform public.sauce_checkin_respond(tok,'improved','4.1% vs 3.2% baseline, 900 visitors','2026-11-11');
 select value into m from public.sauce_products, jsonb_array_elements(profile->'memories') where id='prod_qa' and value->>'id'='test-1';
 if m->>'status' <> 'completed' or m->>'observedOn' <> '2026-11-11' or m->>'outcome' not like 'Check-in reply: the metric moved%4.1% vs 3.2%' then raise exception 'Result not recorded: %', m; end if;
 if m->>'evidence' not like 'Check-in note 2026-11-06: Live since Monday' then raise exception 'Earlier running note lost: %', m; end if;
 if (select version from public.sauce_products where id='prod_qa') <> v+1 then raise exception 'Product version not bumped for sync'; end if;
 if (select jsonb_array_length(profile->'memories') from public.sauce_products where id='prod_qa') <> 2 then raise exception 'Other memories changed'; end if;
 perform public.sauce_checkin_respond(tok,'stop','', '2026-11-11');
 if (select opted_out_at from public.sauce_checkins) is null then raise exception 'Stop did not opt out'; end if;
 begin perform public.sauce_checkin_respond(gen_random_uuid(),'improved','', '2026-11-11'); raise exception 'Unknown token accepted' using errcode='23514';
 exception when raise_exception then if sqlerrm <> 'Check-in unavailable' then raise; end if; end;
 begin perform public.sauce_checkin_respond(tok,'drop table','', '2026-11-11'); raise exception 'Invalid action accepted' using errcode='23514';
 exception when raise_exception then if sqlerrm <> 'Invalid result' then raise; end if; end;
end $$;
reset role;
do $$ begin
 if has_function_privilege('anon','public.sauce_set_test_checkin(text,text,text[],boolean,boolean)','execute')
 or has_function_privilege('anon','public.sauce_checkin_respond(uuid,text,text,date)','execute')
 or has_function_privilege('anon','public.sauce_mcp_record_result(text,text,text,text,date)','execute') then raise exception 'Anonymous access to check-in functions'; end if;
end $$;
select 'mentor check-in SQL checks passed' as result;
rollback;
