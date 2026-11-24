-- Learning data is private to the authenticated owner. Lessons remain public static HTML.
create table public.learning_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 32),
  avatar text not null default 'orbit' check (avatar in ('orbit', 'spark', 'grid', 'wave')),
  created_at timestamptz not null default now()
);
create table public.learning_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null check (event_key ~ '^[a-f0-9]{64}$'),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and octet_length(payload::text) <= 16384
    and payload ->> 'type' in ('check.answered', 'lesson.completed', 'ethics.ruling', 'badge.earned')
    and jsonb_typeof(payload -> 'at') = 'number'
  ),
  received_at timestamptz not null default now(),
  primary key (user_id, event_key)
);
alter table public.learning_profiles enable row level security;
alter table public.learning_events enable row level security;
revoke all on public.learning_profiles, public.learning_events from anon, authenticated;
grant select, insert, update on public.learning_profiles to authenticated;
grant select, insert on public.learning_events to authenticated;
create policy "Read own learning profile" on public.learning_profiles for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Create own learning profile" on public.learning_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Edit own learning profile" on public.learning_profiles for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Read own learning events" on public.learning_events for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Append own learning events" on public.learning_events for insert to authenticated
  with check ((select auth.uid()) = user_id);
-- No event UPDATE/DELETE grants. Multi-device sync appends and never replaces a history.
