-- Repo copy only: Supabase Singapore already had ruleset_info.details_json (added outside the
-- migrations), which this file writes to. On an empty database it is created here.
alter table public.ruleset_info add column if not exists details_json text;

-- 1 of 2: make the uma and ruleset tables match the pipeline output.
-- Uma, gaps and chombo are in hundreds (150 = 15,000). Starting scores were already in hundreds.
-- Old columns (aka, oka, chombo_option, leftover_riichi_rule, more_details) stay until file 2.
-- PRECONDITION: the old games in Supabase are deleted. The block below stops everything if not.

do $$
begin
  if exists (select 1 from public.game_info where ruleset_id is not null or positional_uma_id is not null) then
    raise exception 'Games still use the old rulesets or uma. Delete them first. Nothing was changed.';
  end if;
  if exists (select 1 from public.event_info where ruleset_id is not null) then
    raise exception 'Events still use the old rulesets. Nothing was changed.';
  end if;
end $$;

-- Column changes -------------------------------------------------------------
alter table public.ruleset_info alter column uma_cal drop default;
alter table public.ruleset_info
  alter column uma_cal type public.uma_calculation_method
    using 'positional'::public.uma_calculation_method,
  alter column uma_cal set default 'positional',
  alter column effective_start type date using effective_start::date,
  alter column effective_end   type date using effective_end::date,
  alter column chombo_value set default 200,
  alter column chombo_option set default 'Flat deduction';   -- chombo is now the full penalty (200), so 'Payment to all' would charge it three times

comment on column public.ruleset_info.positional_uma_id is 'Positional rulesets: the uma used. Floating rulesets: the default uma it floats from.';
comment on column public.ruleset_info.chombo_value is 'In hundreds (200 = 20,000).';
comment on table public.uma_positional_lookup is 'Uma by finishing position, in hundreds (150 = 15,000). Add rows; never change the values of an existing one.';

-- Replace the data -----------------------------------------------------------
delete from public.ruleset_info;
delete from public.uma_positional_lookup;

insert into public.uma_positional_lookup
  (positional_uma_id, uma_rank1, uma_rank2, uma_rank3, uma_rank4, category, purpose, status)   -- totals, gaps and play_style are worked out by the table
values
  (1, 150, 50, -50, -150, 'Standard', 'Training for equal-emphasis / raw accumulation play', true),
  (2, 300, 100, -100, -300, 'Standard', 'Training for equal-emphasis / raw accumulation play', true),
  (3, 450, 50, -150, -350, 'Standard', 'Training to get 1st place', true),
  (4, 300, 150, 0, -450, 'Standard', 'Training to avoid last place as a relative average skill rank', true),
  (5, 350, 50, -150, -250, 'Online Event', 'Training or Selection for Online Event', true),
  (6, 200, 100, -100, -200, 'Local Club', 'Certain Local Club Adoption', true),
  (7, 500, 200, 0, -700, 'Oversee Local Event', 'Deprecated - Retain for reference', false),
  (8, 300, 200, 0, -500, 'Local Club', 'Deprecated - Retain for reference', false),
  (9, 350, 150, 0, -500, 'Local Club', 'Deprecated - Retain for reference', false),
  (10, 400, 100, -100, -400, 'Local Club', 'Deprecated - Retain for reference', false),
  (11, 200, 100, 0, -100, 'Rating Injection', 'Inject extra rating into the system due to rating losses from penalties & chonbo', false),
  (12, 350, 150, -50, -250, 'Rating Injection', 'Inject extra rating into the system due to rating losses from penalties & chonbo', false),
  (13, 80, 40, -40, -80, 'Standard', 'Training for equal-emphasis with low dora play', false),
  (14, 600, 200, -200, -600, 'Private', 'House Rules', false),
  (15, 650, 150, -250, -550, 'Private', 'House Rules', false),
  (16, 600, 300, 0, -900, 'Private', 'House Rules', false),
  (17, 750, 250, -350, -650, 'Private', 'House Rules', false),
  (18, 300, 150, -150, -300, 'Private', 'House Rules', false);

insert into public.ruleset_info
  (ruleset_id, name, initial_value, aka_id, aka, uma_cal, positional_uma_id, uma_p1, uma_p2, uma_p3, uma_p4,
   chombo_value, chombo_option, kiriage_mangan, multiple_ron, effective_start, effective_end, details_json)
select v.ruleset_id, v.name, v.initial_value, v.aka_id, a.name::public.aka_enum, v.uma_cal::public.uma_calculation_method,
       v.positional_uma_id, v.uma_p1, v.uma_p2, v.uma_p3, v.uma_p4, v.chombo_value, 'Flat deduction', v.kiriage_mangan, v.multiple_ron,
       v.effective_start::date, v.effective_end::date, v.details_json
from (values
  (1, 'Tenhou', 250, 2, 'positional', 3, 450, 50, -150, -350, 200, false, true, '2006-08-01', '9999-12-31', null),
  (2, 'IORMC 2011', 300, 1, 'positional', 5, 350, 50, -150, -250, 300, false, false, '2011-08-01', '9999-12-31', '842347a441b17e7e81c9798b9ca5d092b3f48b64219d0c64fbad9747fc42.pdf'),
  (3, 'WRC 2014', 300, 1, 'positional', 1, 150, 50, -50, -150, 200, true, false, '2014-07-16', '2017-10-03', null),
  (4, 'Jansou Tenhou', 250, 2, 'positional', 3, 450, 50, -150, -350, 200, true, false, '2016-01-01', '9999-12-31', 'https://tenhou.net/cs/2016/06js/'),
  (5, 'WRC 2017', 300, 1, 'positional', 1, 150, 50, -50, -150, 200, true, false, '2017-10-04', '2022-08-24', null),
  (6, 'M League 2018', 250, 2, 'positional', 3, 450, 50, -150, -350, 300, true, false, '2018-10-01', '9999-12-31', null),
  (7, 'I Sports 2019', 250, 2, 'positional', 6, 200, 100, -100, -200, 200, true, false, '2019-08-02', '2020-12-31', null),
  (8, 'I Sports 2021', 250, 2, 'positional', 1, 150, 50, -50, -150, 200, true, false, '2021-01-01', '2023-12-31', null),
  (9, 'WRC 2022', 300, 1, 'positional', 1, 150, 50, -50, -150, 300, true, false, '2022-08-25', '2025-05-24', null),
  (10, 'JPML A League', 300, 1, 'floating', 13, 80, 40, -40, -80, 300, true, false, '2023-12-21', '9999-12-31', 'JPML A-rules 2023 Revision - Google Docs'),
  (11, 'I Sports 2024', 250, 2, 'positional', 2, 300, 100, -100, -300, 200, true, false, '2024-01-01', '9999-12-31', null),
  (12, 'NUS 2024', 250, 2, 'positional', 3, 450, 50, -150, -350, 200, true, false, '2024-04-05', '9999-12-31', null),
  (13, 'WRC 2025', 300, 1, 'positional', 1, 150, 50, -50, -150, 300, true, false, '2025-05-25', '9999-12-31', null)
) as v(ruleset_id, name, initial_value, aka_id, uma_cal, positional_uma_id, uma_p1, uma_p2, uma_p3, uma_p4,
       chombo_value, kiriage_mangan, multiple_ron, effective_start, effective_end, details_json)
join public.aka_lookup a on a.aka_id = v.aka_id;

-- New rules, now that the data is right --------------------------------------
alter table public.ruleset_info
  add constraint ruleset_info_preset_is_complete
    check (name = 'Custom' or (aka_id is not null and positional_uma_id is not null)),
  add constraint ruleset_info_positional_uma_id_fkey
    foreign key (positional_uma_id) references public.uma_positional_lookup(positional_uma_id),
  add constraint ruleset_info_dates_in_order check (effective_end >= effective_start);

-- The backend adds a ruleset called 'Custom' for each customised game, so only the other names must be unique.
create unique index ruleset_info_preset_name_key on public.ruleset_info (name) where name <> 'Custom';

-- New format: players join games when they want (KYC, SCAPE League) -------
-- Already added to Singapore by hand on 1 Jan 2027; this line covers any other database.
insert into public.event_format (format_id, name, status) values (9, 'Open Play', true)
  on conflict (format_id) do nothing;

-- Next automatic IDs continue after the loaded ones --------------------------
select setval(pg_get_serial_sequence('public.ruleset_info', 'ruleset_id'), (select max(ruleset_id) from public.ruleset_info));
select setval(pg_get_serial_sequence('public.uma_positional_lookup', 'positional_uma_id'), (select max(positional_uma_id) from public.uma_positional_lookup));

-- Final checks: any failure undoes the whole file ----------------------------
do $$
begin
  if (select count(*) from public.uma_positional_lookup) <> 18 then raise exception 'expected 18 uma rows'; end if;
  if (select count(*) from public.ruleset_info) <> 13 then raise exception 'expected 13 rulesets'; end if;
  if exists (select 1 from public.ruleset_info r join public.uma_positional_lookup u using (positional_uma_id)
             where (r.uma_p1, r.uma_p2, r.uma_p3, r.uma_p4) is distinct from (u.uma_rank1, u.uma_rank2, u.uma_rank3, u.uma_rank4)) then
    raise exception 'a ruleset''s uma differs from its uma row';
  end if;
end $$;
