create table public.sauce_review_calendars (
 user_id uuid primary key references auth.users(id) on delete cascade,
 token uuid not null unique default gen_random_uuid()
);
alter table public.sauce_review_calendars enable row level security;
revoke all on public.sauce_review_calendars from anon,authenticated;
grant select,insert,delete on public.sauce_review_calendars to authenticated;
create policy calendar_owner on public.sauce_review_calendars for all to authenticated
using (user_id=auth.uid() and (auth.jwt()->>'client_id') is null)
with check (user_id=auth.uid() and (auth.jwt()->>'client_id') is null);
