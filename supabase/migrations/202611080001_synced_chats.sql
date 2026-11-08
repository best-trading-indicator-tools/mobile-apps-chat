create table public.sauce_chats (
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  id text not null,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  conversation jsonb not null check (jsonb_typeof(conversation)='object' and octet_length(conversation::text)<=750000),
  primary key (user_id,slug,id)
);
alter table public.sauce_chats enable row level security;
revoke all on public.sauce_chats from anon, authenticated;
grant select on public.sauce_chats to authenticated;
create policy chat_owner_read on public.sauce_chats for select to authenticated
using (user_id=auth.uid() and (auth.jwt()->>'client_id') is null);

create sequence public.sauce_chat_revision as integer;
create function public.sauce_write_chat(chat_slug text, chat_id text, expected_version integer, payload jsonb)
returns integer language plpgsql security definer set search_path='' as $$
declare owner_id uuid := auth.uid(); current_version integer; new_version integer;
begin
  if owner_id is null or (auth.jwt()->>'client_id') is not null then raise exception 'Account required'; end if;
  if chat_slug !~ '^[a-z0-9-]{1,100}$' or chat_id !~ '^[a-zA-Z0-9_-]{1,100}$' or expected_version is null or expected_version<0 then raise exception 'Invalid chat'; end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id::text,0));
  select version into current_version from public.sauce_chats where user_id=owner_id and slug=chat_slug and id=chat_id;
  if coalesce(current_version,0)<>expected_version then raise sqlstate 'PT409' using message='Chat changed on another device'; end if;
  if payload is null then
    delete from public.sauce_chats where user_id=owner_id and slug=chat_slug and id=chat_id;
    return 0;
  end if;
  if (payload->>'slug') is distinct from chat_slug or (payload->>'id') is distinct from chat_id or jsonb_typeof(payload->'messages') is distinct from 'array' then raise exception 'Invalid chat'; end if;
  if current_version is null and (select count(*) from public.sauce_chats where user_id=owner_id)>=200 then raise exception 'Cloud chat limit reached'; end if;
  new_version:=nextval('public.sauce_chat_revision');
  insert into public.sauce_chats(user_id,slug,id,version,conversation) values(owner_id,chat_slug,chat_id,new_version,payload)
  on conflict(user_id,slug,id) do update set version=excluded.version,conversation=excluded.conversation,updated_at=now();
  return new_version;
end $$;
revoke all on function public.sauce_write_chat(text,text,integer,jsonb) from public,anon;
grant execute on function public.sauce_write_chat(text,text,integer,jsonb) to authenticated;
