-- Sub players: used only in event_result, for seats that can't be credited to one player.
-- Games always use the real player's ID.
alter table public.player_info
  add column is_placeholder boolean not null default false;
comment on column public.player_info.is_placeholder is 'True for stand-in players (Sub 1-4). Leave out of player lists and leaderboards.';

alter table public.event_result
  add column sub_name text;
comment on column public.event_result.sub_name is 'Who actually played, when player_id is a stand-in (Sub 1-4). Blank on normal rows.';

-- Retired duplicate/test IDs with no Telegram link become the stand-ins.
-- Repo copy only: on an empty database (Docker / CI) the migrations run before the seed, so players
-- 429, 470, 740 and 741 don't exist yet. There the renames and the check are skipped. Supabase
-- Singapore ran the original version of this file, which had the players.
do $$
begin
  if (select count(*) from public.player_info where player_id in (429, 470, 740, 741)) = 4 then
    update public.player_info p
       set display_name = s.new_name, is_placeholder = true
      from (values (429, 'Darren Teo (Dup)', 'Sub 1'),
                   (470, 'Tong Fan Le',      'Sub 2'),
                   (740, 'Poppy 123',        'Sub 3'),
                   (741, 'Asda Adad',        'Sub 4')) as s(id, old_name, new_name)
     where p.player_id = s.id and p.display_name = s.old_name and p.telegram_id is null;

    if (select count(*) from public.player_info where is_placeholder) <> 4 then
      raise exception 'expected 4 placeholder players';
    end if;
  else
    raise notice 'players 429, 470, 740, 741 not found (empty database): no stand-in players set';
  end if;
end $$;
