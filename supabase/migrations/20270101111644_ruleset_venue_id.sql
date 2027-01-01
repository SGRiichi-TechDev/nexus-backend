-- Some rulesets belong to one club. Blank = can be used at any venue.
alter table public.ruleset_info add column venue_id integer references public.venue(venue_id);

comment on column public.ruleset_info.venue_id is 'Blank = any venue. Otherwise only offer this ruleset when the game is at this venue.';

-- Repo copy only: on an empty database (Docker / CI) the migrations run before the seed, so venues 2
-- and 3 don't exist yet. There the updates and the check are skipped. Supabase Singapore ran the
-- original version of this file, which had the venues.
do $$
begin
  if exists (select 1 from public.venue where venue_id = 2)
     and exists (select 1 from public.venue where venue_id = 3) then
    update public.ruleset_info set venue_id = 2 where name in ('I Sports 2019', 'I Sports 2021', 'I Sports 2024');
    update public.ruleset_info set venue_id = 3 where name = 'NUS 2024';
    if (select count(*) from public.ruleset_info where venue_id is not null) <> 4 then raise exception 'expected 4 club rulesets'; end if;
  else
    raise notice 'venues 2 and 3 not found (empty database): club rulesets left without a venue';
  end if;
end $$;
