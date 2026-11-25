alter policy profiles_read_own on public.profiles
  using (id = (select auth.uid()) and (select auth.jwt()) ->> 'is_anonymous' = 'true');

alter policy profiles_create_own on public.profiles
  with check (id = (select auth.uid()) and (select auth.jwt()) ->> 'is_anonymous' = 'true');

alter policy profiles_update_own on public.profiles
  using (id = (select auth.uid()) and (select auth.jwt()) ->> 'is_anonymous' = 'true')
  with check (id = (select auth.uid()) and (select auth.jwt()) ->> 'is_anonymous' = 'true');

alter policy puzzle_attempts_insert_own on public.puzzle_attempts
  with check (user_id = (select auth.uid()) and (select auth.jwt()) ->> 'is_anonymous' = 'true');

alter policy friendships_read_pair on public.friendships
  using ((select auth.uid()) in (user_id, friend_id) and (select auth.jwt()) ->> 'is_anonymous' = 'true');

alter policy spectator_receive on realtime.messages
  using (
    extension = 'broadcast'
    and (select auth.jwt()) ->> 'is_anonymous' = 'true'
    and (select realtime.topic()) ~ '^spectator:[0-9a-f-]{36}$'
  );

create function backend_private.get_ranked_solves(p_puzzle_id text, p_friends_only boolean, p_limit integer)
returns table (nickname text, ms integer)
language plpgsql stable security definer
set search_path = ''
as $$
declare
  player uuid := backend_private.require_player();
begin
  return query
  select p.nickname, best.ms
  from (
    select distinct on (a.user_id) a.user_id, a.ms
    from public.puzzle_attempts a
    where a.puzzle_id = p_puzzle_id and a.correct and not a.hint_used
      and (not p_friends_only or a.user_id = player or exists (
        select from public.friendships f
        where f.user_id = least(player, a.user_id) and f.friend_id = greatest(player, a.user_id)
      ))
    order by a.user_id, a.ms, a.id
  ) best
  join public.profiles p on p.id = best.user_id
  order by best.ms, p.nickname
  limit greatest(1, least(coalesce(p_limit, 20), 100));
end;
$$;

create function public.get_ranked_solves(p_puzzle_id text, p_friends_only boolean, p_limit integer default 20)
returns table (nickname text, ms integer)
language sql stable
set search_path = ''
as $$
  select * from backend_private.get_ranked_solves(p_puzzle_id, p_friends_only, p_limit);
$$;

revoke execute on function public.get_ranked_solves(text, boolean, integer),
  backend_private.get_ranked_solves(text, boolean, integer) from public, anon, authenticated;
grant execute on function public.get_ranked_solves(text, boolean, integer),
  backend_private.get_ranked_solves(text, boolean, integer) to authenticated;
