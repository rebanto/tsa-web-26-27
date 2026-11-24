create schema backend_private;
revoke all on schema backend_private from public, anon, authenticated;
grant usage on schema backend_private to authenticated;

create table public.profiles (
  id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nickname text not null check (
    nickname ~ '^[A-Za-z0-9][A-Za-z0-9_-]{2,19}$'
    and regexp_replace(lower(nickname), '[_-]', '', 'g')
      !~ '(fuck|shit|bitch|cunt|nigg|fagg|^admin[0-9]*$|^moderator[0-9]*$)'
  ),
  friend_code text not null unique
    default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  puzzle_rating integer not null default 1200 check (puzzle_rating >= 100),
  created_at timestamptz not null default now()
);
create unique index profiles_nickname_key on public.profiles (lower(nickname));
create index profiles_rating_idx on public.profiles (puzzle_rating desc, nickname);

create table public.puzzle_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  puzzle_id text not null check (puzzle_id ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$'),
  correct boolean not null,
  ms integer not null check (ms between 250 and 3600000),
  hint_used boolean not null,
  rating_before integer not null,
  rating_after integer not null,
  created_at timestamptz not null default now()
);
create index puzzle_attempts_user_time_idx on public.puzzle_attempts (user_id, created_at desc);
create index puzzle_attempts_puzzle_time_idx on public.puzzle_attempts (puzzle_id, user_id, ms, id)
  where correct;

-- One undirected edge per pair.
create table public.friendships (
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id < friend_id)
);
create index friendships_friend_idx on public.friendships (friend_id);

create table public.leagues (
  league_id bigint generated always as identity primary key,
  week_start date not null check (extract(isodow from week_start) = 1),
  tier text not null check (tier in ('bronze', 'silver', 'gold')),
  unique (week_start, league_id)
);

create table public.league_members (
  user_id uuid not null references public.profiles(id) on delete cascade,
  league_id bigint not null,
  week_start date not null,
  weekly_xp integer not null default 0 check (weekly_xp >= 0),
  primary key (user_id, week_start),
  foreign key (week_start, league_id) references public.leagues(week_start, league_id) on delete cascade
);
create index league_members_league_idx on public.league_members (week_start, league_id);

create table public.human_or_ai_votes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  round_id text not null check (round_id ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$'),
  item_id text not null check (item_id ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$'),
  guess text not null check (guess in ('human', 'ai')),
  correct boolean not null,
  created_at timestamptz not null default now(),
  primary key (user_id, round_id, item_id)
);
create index human_or_ai_votes_round_item_idx on public.human_or_ai_votes (round_id, item_id);

create table public.promptathon_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  challenge_id text not null check (challenge_id ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$'),
  body text not null check (
    char_length(btrim(body)) between 1 and 2000
    and body ~ '[^[:space:]]'
    and body !~* '([[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}|https?://|www\.)'
    and body !~ '(^|[^0-9])([0-9][ .()+-]*){10,}($|[^0-9])'
  ),
  created_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);
create index promptathon_submissions_challenge_idx on public.promptathon_submissions (challenge_id);

create table public.promptathon_votes (
  voter_id uuid not null references public.profiles(id) on delete cascade,
  submission_id uuid not null references public.promptathon_submissions(id) on delete cascade,
  score integer not null check (score between 1 and 5),
  created_at timestamptz not null default now(),
  primary key (voter_id, submission_id)
);
create index promptathon_votes_submission_idx on public.promptathon_votes (submission_id);

create table public.live_sessions (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  session_id uuid not null unique default gen_random_uuid(),
  puzzle_id text not null check (puzzle_id ~ '^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$'),
  state jsonb not null check (
    jsonb_typeof(state) = 'object'
    and state - 'progress' = '{}'::jsonb
    and coalesce(jsonb_typeof(state -> 'progress') = 'number', false)
    and (state ->> 'progress') ~ '^([0-9]|[1-9][0-9]|100)$'
  ),
  updated_at timestamptz not null default now()
);
create index live_sessions_puzzle_idx on public.live_sessions (puzzle_id, updated_at desc);

alter table public.profiles enable row level security;
alter table public.puzzle_attempts enable row level security;
alter table public.friendships enable row level security;
alter table public.leagues enable row level security;
alter table public.league_members enable row level security;
alter table public.human_or_ai_votes enable row level security;
alter table public.promptathon_submissions enable row level security;
alter table public.promptathon_votes enable row level security;
alter table public.live_sessions enable row level security;

revoke all on public.profiles, public.puzzle_attempts, public.friendships, public.leagues,
  public.league_members, public.human_or_ai_votes, public.promptathon_submissions,
  public.promptathon_votes, public.live_sessions from public, anon, authenticated;

grant select on public.profiles, public.friendships to authenticated;
grant insert (nickname), update (nickname) on public.profiles to authenticated;
grant insert (user_id, puzzle_id, correct, ms, hint_used) on public.puzzle_attempts to authenticated;

create policy profiles_read_own on public.profiles for select to authenticated
  using (id = (select auth.uid()) and (select auth.jwt() ->> 'is_anonymous') = 'true');
create policy profiles_create_own on public.profiles for insert to authenticated
  with check (id = (select auth.uid()) and (select auth.jwt() ->> 'is_anonymous') = 'true');
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid()) and (select auth.jwt() ->> 'is_anonymous') = 'true')
  with check (id = (select auth.uid()) and (select auth.jwt() ->> 'is_anonymous') = 'true');
create policy puzzle_attempts_insert_own on public.puzzle_attempts for insert to authenticated
  with check (user_id = (select auth.uid()) and (select auth.jwt() ->> 'is_anonymous') = 'true');
create policy friendships_read_pair on public.friendships for select to authenticated
  using (
    (select auth.uid()) in (user_id, friend_id)
    and (select auth.jwt() ->> 'is_anonymous') = 'true'
  );

create function backend_private.require_player()
returns uuid
language plpgsql stable
set search_path = ''
as $$
begin
  if auth.uid() is null or (auth.jwt() ->> 'is_anonymous') is distinct from 'true' then
    raise exception 'An anonymous player session is required' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

create function backend_private.current_week()
returns date
language sql stable
set search_path = ''
as $$
  select date_trunc('week', now() at time zone 'UTC')::date;
$$;

create function backend_private.score_attempt()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  player uuid := backend_private.require_player();
  previous_rating integer;
  already_solved boolean;
begin
  if new.user_id is distinct from player then
    raise exception 'Only your own attempts are allowed' using errcode = '42501';
  end if;

  select p.puzzle_rating into previous_rating from public.profiles p where p.id = player for update;
  if not found then
    raise exception 'Choose a nickname first' using errcode = '23503';
  end if;

  new.created_at := clock_timestamp();
  if exists (
    select from public.puzzle_attempts a
    where a.user_id = player and a.created_at > new.created_at - interval '1 second'
  ) then
    raise exception 'Wait a second before submitting the next attempt' using errcode = '22023';
  end if;

  select exists (
    select from public.puzzle_attempts a
    where a.user_id = player and a.puzzle_id = new.puzzle_id and a.correct
  ) into already_solved;
  new.rating_before := previous_rating;
  new.rating_after := greatest(100, previous_rating + case
    when already_solved then 0
    when not new.correct then -12
    when new.hint_used then 8
    else 16
  end);

  if new.rating_after <> previous_rating then
    update public.profiles set puzzle_rating = new.rating_after where id = player;
  end if;
  if new.correct and not already_solved then
    update public.league_members
    set weekly_xp = weekly_xp + case when new.hint_used then 5 else 10 end
    where user_id = player and week_start = backend_private.current_week();
  end if;
  return new;
end;
$$;

create trigger score_attempt before insert on public.puzzle_attempts
  for each row execute function backend_private.score_attempt();

create function public.set_nickname(p_nickname text)
returns table (nickname text, friend_code text, puzzle_rating integer)
language sql
set search_path = ''
as $$
  insert into public.profiles as p (nickname) values (btrim(p_nickname))
  on conflict (id) do update set nickname = excluded.nickname
  returning p.nickname, p.friend_code, p.puzzle_rating;
$$;

create function backend_private.submit_attempt(p_puzzle_id text, p_correct boolean, p_ms integer, p_hint_used boolean)
returns table (rating_before integer, rating_after integer)
language sql security definer
set search_path = ''
as $$
  insert into public.puzzle_attempts as a (user_id, puzzle_id, correct, ms, hint_used)
  values (backend_private.require_player(), p_puzzle_id, p_correct, p_ms, p_hint_used)
  returning a.rating_before, a.rating_after;
$$;

create function backend_private.add_friend_by_code(p_friend_code text)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  player uuid := backend_private.require_player();
  friend uuid;
  display_name text;
begin
  select p.id, p.nickname into friend, display_name
  from public.profiles p where p.friend_code = upper(btrim(p_friend_code));
  if friend is null or friend = player then
    raise exception 'Friend code does not match another player' using errcode = '22023';
  end if;
  insert into public.friendships (user_id, friend_id)
  values (least(player, friend), greatest(player, friend)) on conflict do nothing;
  return display_name;
end;
$$;

create function backend_private.join_weekly_league()
returns table (league_id bigint, week_start date, tier text)
language plpgsql security definer
set search_path = ''
as $$
declare
  player uuid := backend_private.require_player();
  week date := backend_private.current_week();
  bucket bigint;
  bucket_tier text;
begin
  select case when p.puzzle_rating >= 1600 then 'gold'
              when p.puzzle_rating >= 1350 then 'silver'
              else 'bronze' end
  into bucket_tier from public.profiles p where p.id = player for update;
  if not found then
    raise exception 'Choose a nickname first' using errcode = '23503';
  end if;

  -- Serialize bucket allocation for the same UTC week.
  perform pg_advisory_xact_lock(724301, week - date '2000-01-03');
  select m.league_id into bucket
    from public.league_members m where m.user_id = player and m.week_start = week;
  if bucket is null then
    select l.league_id into bucket
    from public.leagues l
    left join public.league_members m using (week_start, league_id)
    where l.week_start = week and l.tier = bucket_tier
    group by l.league_id
    having count(m.user_id) < 30
    order by l.league_id
    limit 1;
    if bucket is null then
      insert into public.leagues as l (week_start, tier) values (week, bucket_tier)
      returning l.league_id into bucket;
    end if;
    insert into public.league_members (user_id, league_id, week_start)
    values (player, bucket, week);
  end if;
  return query select l.league_id, l.week_start, l.tier from public.leagues l
    where (l.week_start, l.league_id) = (week, bucket);
end;
$$;

create function backend_private.get_global_leaderboard(p_limit integer)
returns table (nickname text, puzzle_rating integer)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  perform backend_private.require_player();
  return query select p.nickname, p.puzzle_rating
  from public.profiles p order by p.puzzle_rating desc, p.nickname
  limit greatest(1, least(coalesce(p_limit, 20), 100));
end;
$$;

create function backend_private.get_fastest_solves(p_puzzle_id text, p_limit integer)
returns table (nickname text, ms integer, hint_used boolean)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  perform backend_private.require_player();
  return query
  select p.nickname, best.ms, best.hint_used
  from (
    select distinct on (a.user_id) a.user_id, a.ms, a.hint_used
    from public.puzzle_attempts a
    where a.puzzle_id = p_puzzle_id and a.correct
    order by a.user_id, a.ms, a.id
  ) best
  join public.profiles p on p.id = best.user_id
  order by best.ms, p.nickname
  limit greatest(1, least(coalesce(p_limit, 20), 100));
end;
$$;

create function backend_private.get_friends_leaderboard(p_limit integer)
returns table (nickname text, puzzle_rating integer)
language plpgsql stable security definer
set search_path = ''
as $$
declare
  player uuid := backend_private.require_player();
begin
  return query
  select p.nickname, p.puzzle_rating
  from (
    select player as id
    union all select f.friend_id from public.friendships f where f.user_id = player
    union all select f.user_id from public.friendships f where f.friend_id = player
  ) peers join public.profiles p using (id)
  order by p.puzzle_rating desc, p.nickname
  limit greatest(1, least(coalesce(p_limit, 20), 100));
end;
$$;

create function backend_private.get_league_standings(p_league_id bigint)
returns table (nickname text, weekly_xp integer)
language plpgsql stable security definer
set search_path = ''
as $$
declare
  player uuid := backend_private.require_player();
  week date;
begin
  select l.week_start into week from public.leagues l where l.league_id = p_league_id;
  if not exists (
    select from public.league_members m
    where m.user_id = player and m.week_start = week and m.league_id = p_league_id
  ) then
    raise exception 'Membership in this league is required' using errcode = '42501';
  end if;
  return query
  select p.nickname, m.weekly_xp
  from public.league_members m join public.profiles p on p.id = m.user_id
  where m.week_start = week and m.league_id = p_league_id
  order by m.weekly_xp desc, p.nickname;
end;
$$;

create function backend_private.vote_human_or_ai(p_round_id text, p_item_id text, p_guess text, p_correct boolean)
returns boolean
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.human_or_ai_votes (user_id, round_id, item_id, guess, correct)
  values (backend_private.require_player(), p_round_id, p_item_id, p_guess, p_correct)
  on conflict do nothing;
  return found;
end;
$$;

create function backend_private.get_human_or_ai_stats(p_round_id text, p_item_id text)
returns table (vote_count bigint, percent_correct numeric)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  perform backend_private.require_player();
  return query
  select count(*), round(100.0 * count(*) filter (where v.correct) / nullif(count(*), 0), 1)
  from public.human_or_ai_votes v
  where v.round_id = p_round_id and v.item_id = p_item_id
  having count(*) >= 5;
end;
$$;

create function backend_private.submit_promptathon(p_challenge_id text, p_body text)
returns uuid
language sql security definer
set search_path = ''
as $$
  insert into public.promptathon_submissions (user_id, challenge_id, body)
  values (backend_private.require_player(), p_challenge_id, btrim(p_body))
  returning id;
$$;

create function backend_private.vote_promptathon(p_submission_id uuid, p_score integer)
returns boolean
language plpgsql security definer
set search_path = ''
as $$
declare
  player uuid := backend_private.require_player();
begin
  if not exists (
    select from public.promptathon_submissions s
    where s.id = p_submission_id and s.user_id <> player
  ) then
    raise exception 'Choose another player''s submission' using errcode = '22023';
  end if;
  insert into public.promptathon_votes (voter_id, submission_id, score)
  values (player, p_submission_id, p_score)
  on conflict do nothing;
  return found;
end;
$$;

create function backend_private.get_promptathon_results(p_challenge_id text, p_limit integer, p_offset integer)
returns table (submission_id uuid, nickname text, body text, vote_count bigint, average_score numeric)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  perform backend_private.require_player();
  return query
  select s.id, p.nickname, s.body, count(v.voter_id), coalesce(round(avg(v.score), 2), 0)
  from public.promptathon_submissions s
  join public.profiles p on p.id = s.user_id
  left join public.promptathon_votes v on v.submission_id = s.id
  where s.challenge_id = p_challenge_id
  group by s.id, p.nickname
  order by avg(v.score) desc nulls last, count(v.voter_id) desc, s.created_at, s.id
  limit greatest(1, least(coalesce(p_limit, 20), 100))
  offset greatest(0, coalesce(p_offset, 0));
end;
$$;

create function backend_private.publish_live_session(p_puzzle_id text, p_progress integer)
returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  player uuid := backend_private.require_player();
  active_session uuid;
begin
  insert into public.live_sessions as s (user_id, puzzle_id, state)
  values (player, p_puzzle_id, jsonb_build_object('progress', p_progress))
  on conflict (user_id) do update
  set session_id = case when s.puzzle_id <> excluded.puzzle_id
                       or s.updated_at < now() - interval '5 minutes'
                       then excluded.session_id else s.session_id end,
      puzzle_id = excluded.puzzle_id,
      state = excluded.state,
      updated_at = now()
  where s.updated_at <= now() - interval '1 second'
  returning s.session_id into active_session;

  if not found then
    raise exception 'Wait a second before sending another progress update' using errcode = '22023';
  end if;
  return active_session;
end;
$$;

create function backend_private.stop_live_session()
returns void
language sql security definer
set search_path = ''
as $$
  delete from public.live_sessions where user_id = backend_private.require_player();
$$;

create function backend_private.get_live_sessions(p_puzzle_id text)
returns table (session_id uuid, nickname text, progress integer)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  perform backend_private.require_player();
  return query
  select s.session_id, p.nickname, (s.state ->> 'progress')::integer
  from public.live_sessions s join public.profiles p on p.id = s.user_id
  where s.puzzle_id = p_puzzle_id and s.updated_at >= now() - interval '5 minutes'
  order by s.updated_at desc, s.session_id
  limit 30;
end;
$$;

create function backend_private.broadcast_live_session()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  display_name text;
begin
  if tg_op = 'DELETE' or (tg_op = 'UPDATE' and old.session_id <> new.session_id) then
    perform realtime.send('{}'::jsonb, 'ended', 'spectator:' || old.session_id, true);
  end if;
  if tg_op <> 'DELETE' then
    select p.nickname into display_name from public.profiles p where p.id = new.user_id;
    perform realtime.send(
      jsonb_build_object('nickname', display_name, 'progress', (new.state ->> 'progress')::integer),
      'progress', 'spectator:' || new.session_id, true
    );
  end if;
  return null;
end;
$$;

create trigger broadcast_live_session after insert or update or delete on public.live_sessions
  for each row execute function backend_private.broadcast_live_session();
alter publication supabase_realtime add table public.live_sessions;

-- Use a private Broadcast channel so spectators never receive raw row changes.
create policy spectator_receive on realtime.messages for select to authenticated
  using (
    extension = 'broadcast'
    and (select auth.jwt() ->> 'is_anonymous') = 'true'
    and (select realtime.topic()) ~ '^spectator:[0-9a-f-]{36}$'
  );

-- API functions are invokers. Privileged implementations stay outside the exposed schema.
create function public.submit_attempt(p_puzzle_id text, p_correct boolean, p_ms integer, p_hint_used boolean)
returns table (rating_before integer, rating_after integer)
language sql
set search_path = ''
as $$
  select * from backend_private.submit_attempt(p_puzzle_id, p_correct, p_ms, p_hint_used);
$$;

create function public.add_friend_by_code(p_friend_code text)
returns text
language sql
set search_path = ''
as $$
  select backend_private.add_friend_by_code(p_friend_code);
$$;

create function public.join_weekly_league()
returns table (league_id bigint, week_start date, tier text)
language sql
set search_path = ''
as $$
  select * from backend_private.join_weekly_league();
$$;

create function public.get_global_leaderboard(p_limit integer default 20)
returns table (nickname text, puzzle_rating integer)
language sql stable
set search_path = ''
as $$
  select * from backend_private.get_global_leaderboard(p_limit);
$$;

create function public.get_fastest_solves(p_puzzle_id text, p_limit integer default 20)
returns table (nickname text, ms integer, hint_used boolean)
language sql stable
set search_path = ''
as $$
  select * from backend_private.get_fastest_solves(p_puzzle_id, p_limit);
$$;

create function public.get_friends_leaderboard(p_limit integer default 20)
returns table (nickname text, puzzle_rating integer)
language sql stable
set search_path = ''
as $$
  select * from backend_private.get_friends_leaderboard(p_limit);
$$;

create function public.get_league_standings(p_league_id bigint)
returns table (nickname text, weekly_xp integer)
language sql stable
set search_path = ''
as $$
  select * from backend_private.get_league_standings(p_league_id);
$$;

create function public.vote_human_or_ai(p_round_id text, p_item_id text, p_guess text, p_correct boolean)
returns boolean
language sql
set search_path = ''
as $$
  select backend_private.vote_human_or_ai(p_round_id, p_item_id, p_guess, p_correct);
$$;

create function public.get_human_or_ai_stats(p_round_id text, p_item_id text)
returns table (vote_count bigint, percent_correct numeric)
language sql stable
set search_path = ''
as $$
  select * from backend_private.get_human_or_ai_stats(p_round_id, p_item_id);
$$;

create function public.submit_promptathon(p_challenge_id text, p_body text)
returns uuid
language sql
set search_path = ''
as $$
  select backend_private.submit_promptathon(p_challenge_id, p_body);
$$;

create function public.vote_promptathon(p_submission_id uuid, p_score integer)
returns boolean
language sql
set search_path = ''
as $$
  select backend_private.vote_promptathon(p_submission_id, p_score);
$$;

create function public.get_promptathon_results(p_challenge_id text, p_limit integer default 20, p_offset integer default 0)
returns table (submission_id uuid, nickname text, body text, vote_count bigint, average_score numeric)
language sql stable
set search_path = ''
as $$
  select * from backend_private.get_promptathon_results(p_challenge_id, p_limit, p_offset);
$$;

create function public.publish_live_session(p_puzzle_id text, p_progress integer)
returns uuid
language sql
set search_path = ''
as $$
  select backend_private.publish_live_session(p_puzzle_id, p_progress);
$$;

create function public.stop_live_session()
returns void
language sql
set search_path = ''
as $$
  select backend_private.stop_live_session();
$$;

create function public.get_live_sessions(p_puzzle_id text)
returns table (session_id uuid, nickname text, progress integer)
language sql stable
set search_path = ''
as $$
  select * from backend_private.get_live_sessions(p_puzzle_id);
$$;

revoke execute on all functions in schema backend_private from public, anon, authenticated;

revoke execute on function
  public.set_nickname(text),
  public.submit_attempt(text, boolean, integer, boolean),
  public.add_friend_by_code(text),
  public.join_weekly_league(),
  public.get_global_leaderboard(integer),
  public.get_fastest_solves(text, integer),
  public.get_friends_leaderboard(integer),
  public.get_league_standings(bigint),
  public.vote_human_or_ai(text, text, text, boolean),
  public.get_human_or_ai_stats(text, text),
  public.submit_promptathon(text, text),
  public.vote_promptathon(uuid, integer),
  public.get_promptathon_results(text, integer, integer),
  public.publish_live_session(text, integer),
  public.stop_live_session(),
  public.get_live_sessions(text)
from public, anon, authenticated;

grant execute on function
  public.set_nickname(text),
  public.submit_attempt(text, boolean, integer, boolean),
  public.add_friend_by_code(text),
  public.join_weekly_league(),
  public.get_global_leaderboard(integer),
  public.get_fastest_solves(text, integer),
  public.get_friends_leaderboard(integer),
  public.get_league_standings(bigint),
  public.vote_human_or_ai(text, text, text, boolean),
  public.get_human_or_ai_stats(text, text),
  public.submit_promptathon(text, text),
  public.vote_promptathon(uuid, integer),
  public.get_promptathon_results(text, integer, integer),
  public.publish_live_session(text, integer),
  public.stop_live_session(),
  public.get_live_sessions(text),
  backend_private.submit_attempt(text, boolean, integer, boolean),
  backend_private.add_friend_by_code(text),
  backend_private.join_weekly_league(),
  backend_private.get_global_leaderboard(integer),
  backend_private.get_fastest_solves(text, integer),
  backend_private.get_friends_leaderboard(integer),
  backend_private.get_league_standings(bigint),
  backend_private.vote_human_or_ai(text, text, text, boolean),
  backend_private.get_human_or_ai_stats(text, text),
  backend_private.submit_promptathon(text, text),
  backend_private.vote_promptathon(uuid, integer),
  backend_private.get_promptathon_results(text, integer, integer),
  backend_private.publish_live_session(text, integer),
  backend_private.stop_live_session(),
  backend_private.get_live_sessions(text)
to authenticated;
