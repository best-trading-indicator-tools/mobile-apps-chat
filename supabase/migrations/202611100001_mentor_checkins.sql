-- Mentor check-ins for tracked tests: opt-in per account and per test, delivered by email and/or web push.
-- Content is read from the live experiment memory in sauce_products at send time, so edits, reschedules and
-- recorded results take effect without copying private test text into these tables.
begin;

create table public.sauce_checkin_settings (
 user_id uuid primary key references auth.users(id) on delete cascade,
 email_enabled boolean not null default false,
 push_enabled boolean not null default false,
 time_zone text not null default 'UTC' check (time_zone ~ '^[A-Za-z0-9_+/-]{1,64}$'),
 quiet_start smallint not null default 21 check (quiet_start between 0 and 23),
 quiet_end smallint not null default 9 check (quiet_end between 0 and 23),
 unsubscribe_token uuid not null unique default gen_random_uuid(),
 updated_at timestamptz not null default now()
);

create table public.sauce_checkins (
 user_id uuid not null references auth.users(id) on delete cascade,
 product_id text not null check (product_id ~ '^[A-Za-z0-9_-]{1,100}$'),
 test_id text not null check (test_id ~ '^[A-Za-z0-9_-]{1,100}$'),
 mentor_slugs text[] not null check (cardinality(mentor_slugs) between 1 and 3),
 email boolean not null default false,
 push boolean not null default false,
 response_token uuid not null unique default gen_random_uuid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 opted_out_at timestamptz,
 primary key (user_id, product_id, test_id)
);
create index sauce_checkins_active on public.sauce_checkins (updated_at) where opted_out_at is null and (email or push);

create table public.sauce_push_subscriptions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 endpoint text not null unique check (endpoint ~ '^https://' and length(endpoint) <= 1000),
 p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{80,100}$'),
 auth text not null check (auth ~ '^[A-Za-z0-9_-]{16,32}$'),
 created_at timestamptz not null default now(),
 last_success_at timestamptz,
 failures smallint not null default 0
);
create index sauce_push_subscriptions_user on public.sauce_push_subscriptions (user_id);

-- One row per (test, review date, stage, channel). The unique key is the idempotency guarantee.
create table public.sauce_checkin_deliveries (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 product_id text not null,
 test_id text not null,
 review_on date not null,
 stage text not null check (stage in ('midpoint','review','overdue')),
 channel text not null check (channel in ('email','push')),
 status text not null default 'pending' check (status in ('pending','sending','sent','failed','skipped')),
 attempts smallint not null default 0,
 error_code text check (error_code is null or error_code ~ '^[a-z0-9_]{1,40}$'),
 last_attempt_at timestamptz,
 sent_at timestamptz,
 created_at timestamptz not null default now(),
 unique (user_id, product_id, test_id, review_on, stage, channel)
);
create index sauce_checkin_deliveries_recent on public.sauce_checkin_deliveries (user_id, channel, sent_at);

alter table public.sauce_checkin_settings enable row level security;
alter table public.sauce_checkins enable row level security;
alter table public.sauce_push_subscriptions enable row level security;
alter table public.sauce_checkin_deliveries enable row level security;
revoke all on public.sauce_checkin_settings, public.sauce_checkins, public.sauce_push_subscriptions, public.sauce_checkin_deliveries from anon, authenticated;
grant all on public.sauce_checkin_settings, public.sauce_checkins, public.sauce_push_subscriptions, public.sauce_checkin_deliveries to service_role;

-- The website reads and edits its own settings and push devices. Delegated OAuth assistants cannot.
grant select, insert, update on public.sauce_checkin_settings to authenticated;
create policy checkin_settings_owner on public.sauce_checkin_settings for all to authenticated
 using (user_id = auth.uid() and (auth.jwt()->>'client_id') is null)
 with check (user_id = auth.uid() and (auth.jwt()->>'client_id') is null);
grant select (user_id, product_id, test_id, mentor_slugs, email, push, created_at, updated_at, opted_out_at) on public.sauce_checkins to authenticated;
create policy checkins_owner_read on public.sauce_checkins for select to authenticated
 using (user_id = auth.uid() and (auth.jwt()->>'client_id') is null);
grant select (id, user_id, created_at, last_success_at), insert, delete on public.sauce_push_subscriptions to authenticated;
create policy push_owner on public.sauce_push_subscriptions for all to authenticated
 using (user_id = auth.uid() and (auth.jwt()->>'client_id') is null)
 with check (user_id = auth.uid() and (auth.jwt()->>'client_id') is null);

-- Website and workspace MCP both opt a test in or out here. A delegated assistant may change email only:
-- push is tied to a browser device the user approved on the website.
create function public.sauce_set_test_checkin(p_product text, p_test text, p_mentors text[], p_email boolean, p_push boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner_id uuid := auth.uid(); delegated boolean := (auth.jwt()->>'client_id') is not null; saved public.sauce_checkins;
begin
 if owner_id is null then raise exception 'Forbidden' using errcode='42501'; end if;
 if p_product !~ '^[A-Za-z0-9_-]{1,100}$' or p_test !~ '^[A-Za-z0-9_-]{1,100}$' then raise exception 'Invalid test'; end if;
 if p_mentors is null or cardinality(p_mentors) not between 1 and 3 or exists(select 1 from unnest(p_mentors) m where m !~ '^[a-z0-9-]{1,100}$') then raise exception 'Invalid mentors'; end if;
 if delegated and p_push is not null then raise exception 'Push check-ins are set on the website' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner_id::text, 1));
 if not exists(select 1 from public.sauce_checkins c where c.user_id=owner_id and c.product_id=p_product and c.test_id=p_test)
    and (select count(*) from public.sauce_checkins c where c.user_id=owner_id) >= 60 then raise exception 'Check-in limit reached'; end if;
 insert into public.sauce_checkin_settings as s (user_id) values (owner_id) on conflict on constraint sauce_checkin_settings_pkey do nothing;
 insert into public.sauce_checkins as c (user_id, product_id, test_id, mentor_slugs, email, push)
 values (owner_id, p_product, p_test, p_mentors, coalesce(p_email,false), coalesce(p_push,false))
 on conflict on constraint sauce_checkins_pkey do update set mentor_slugs=excluded.mentor_slugs,
   email=coalesce(p_email, c.email), push=coalesce(p_push, c.push), updated_at=now(),
   opted_out_at=case when coalesce(p_email, c.email) or coalesce(p_push, c.push) then null else now() end
 returning * into saved;
 if p_email then update public.sauce_checkin_settings s set email_enabled=true, updated_at=now() where s.user_id=owner_id; end if;
 if p_push then update public.sauce_checkin_settings s set push_enabled=true, updated_at=now() where s.user_id=owner_id; end if;
 return jsonb_build_object('productId', saved.product_id, 'testId', saved.test_id, 'mentors', to_jsonb(saved.mentor_slugs), 'email', saved.email, 'push', saved.push);
end $$;
revoke all on function public.sauce_set_test_checkin(text,text,text[],boolean,boolean) from public, anon;
grant execute on function public.sauce_set_test_checkin(text,text,text[],boolean,boolean) to authenticated;

-- Shared result writer. Records a user report on the experiment memory; never invents a number.
create function public.sauce_apply_test_result(owner_id uuid, p_product text, p_test text, p_outcome text, p_note text, p_today date)
returns jsonb language plpgsql security definer set search_path='' as $$
declare existing public.sauce_products; records jsonb; idx integer; item jsonb; note text := left(btrim(coalesce(p_note,'')), 600); summary text;
begin
 if p_outcome not in ('improved','no_change','running') then raise exception 'Invalid result'; end if;
 perform pg_advisory_xact_lock(hashtextextended(owner_id::text,0));
 select * into existing from public.sauce_products where user_id=owner_id and id=p_product and deleted_at is null for update;
 if existing.id is null then raise exception 'Test unavailable'; end if;
 records := coalesce(existing.profile->'memories','[]');
 select ordinality-1, value into idx, item from jsonb_array_elements(records) with ordinality where value->>'id'=p_test and value->>'kind'='experiment';
 if item is null then raise exception 'Test unavailable'; end if;
 if p_outcome = 'running' then
  item := item || jsonb_build_object('status','running');
  if note <> '' then item := item || jsonb_build_object('evidence', left(concat_ws(E'\n', nullif(item->>'evidence',''), 'Check-in note ' || p_today || ': ' || note), 600)); end if;
 else
  summary := case p_outcome when 'improved' then 'Check-in reply: the metric moved in the intended direction.' else 'Check-in reply: no improvement on the metric.' end;
  item := item || jsonb_build_object('status','completed','observedOn',p_today::text,'outcome', left(summary || case when note <> '' then ' ' || note else '' end, 1200));
 end if;
 update public.sauce_products set profile=jsonb_set(jsonb_set(profile, array['memories', idx::text], item), '{updatedAt}', to_jsonb(now())),
   version=version+1, updated_at=now() where user_id=owner_id and id=p_product;
 return jsonb_build_object('id', item->>'id', 'status', item->>'status', 'outcome', item->>'outcome', 'observedOn', item->>'observedOn');
end $$;
revoke all on function public.sauce_apply_test_result(uuid,text,text,text,text,date) from public, anon, authenticated;

-- One-tap answers from an email or notification carry the per-test response token, never a session.
create function public.sauce_checkin_respond(p_token uuid, p_action text, p_note text, p_today date)
returns jsonb language plpgsql security definer set search_path='' as $$
declare match_row public.sauce_checkins;
begin
 select * into match_row from public.sauce_checkins c where c.response_token=p_token;
 if match_row.user_id is null then raise exception 'Check-in unavailable'; end if;
 if p_action = 'stop' then
  update public.sauce_checkins c set opted_out_at=now(), updated_at=now() where c.response_token=p_token;
  return jsonb_build_object('stopped', true);
 end if;
 return public.sauce_apply_test_result(match_row.user_id, match_row.product_id, match_row.test_id, p_action, p_note, p_today);
end $$;
revoke all on function public.sauce_checkin_respond(uuid,text,text,date) from public, anon, authenticated;
grant execute on function public.sauce_checkin_respond(uuid,text,text,date) to service_role;

-- Workspace MCP: the delegated assistant records the user's stated result on a selected test.
create function public.sauce_mcp_record_result(p_product text, p_test text, p_outcome text, p_note text, p_today date)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Forbidden' using errcode='42501'; end if;
 return public.sauce_apply_test_result(auth.uid(), p_product, p_test, p_outcome, p_note, p_today);
end $$;
revoke all on function public.sauce_mcp_record_result(text,text,text,text,date) from public, anon;
grant execute on function public.sauce_mcp_record_result(text,text,text,text,date) to authenticated;

-- Atomic claim for the scheduled sender: creates the delivery row once, then lets exactly one run attempt it.
-- A row is retried at most three times, no sooner than 30 minutes after the previous attempt.
create function public.sauce_claim_checkin_delivery(p_user uuid, p_product text, p_test text, p_review date, p_stage text, p_channel text)
returns uuid language plpgsql security definer set search_path='' as $$
declare claimed uuid;
begin
 insert into public.sauce_checkin_deliveries(user_id, product_id, test_id, review_on, stage, channel)
 values (p_user, p_product, p_test, p_review, p_stage, p_channel) on conflict do nothing;
 update public.sauce_checkin_deliveries set status='sending', attempts=attempts+1, last_attempt_at=now()
 where user_id=p_user and product_id=p_product and test_id=p_test and review_on=p_review and stage=p_stage and channel=p_channel
   and status in ('pending','failed','sending') and attempts < 3
   and (last_attempt_at is null or last_attempt_at < now() - interval '30 minutes')
 returning id into claimed;
 return claimed;
end $$;
revoke all on function public.sauce_claim_checkin_delivery(uuid,text,text,date,text,text) from public, anon, authenticated;
grant execute on function public.sauce_claim_checkin_delivery(uuid,text,text,date,text,text) to service_role;
commit;
