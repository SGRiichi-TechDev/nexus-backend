-- The community's usual rules, one version per rule change, like WRC. All: 25,000 start, aka-ari, any venue.
update public.ruleset_info set name = 'SgRiichi 2025', effective_start = '2025-05-25' where ruleset_id = 14 and name = 'SgRiichi Default';

insert into public.ruleset_info
  (ruleset_id, name, initial_value, aka_id, aka, uma_cal, positional_uma_id, uma_p1, uma_p2, uma_p3, uma_p4,
   chombo_value, chombo_option, kiriage_mangan, multiple_ron, effective_start, effective_end, is_selectable, venue_id)
values
  (15, 'SgRiichi 2021', 250, 2, 'Aka-Ari', 'positional', 1, 150,  50,  -50, -150, 200, 'Flat deduction', true, false, '2021-01-26', '2022-08-24', false, null),
  (16, 'SgRiichi 2022', 250, 2, 'Aka-Ari', 'positional', 1, 150,  50,  -50, -150, 300, 'Flat deduction', true, false, '2022-08-25', '2024-08-31', false, null),
  (17, 'SgRiichi 2024', 250, 2, 'Aka-Ari', 'positional', 2, 300, 100, -100, -300, 300, 'Flat deduction', true, false, '2024-09-01', '2025-05-24', false, null);

select setval(pg_get_serial_sequence('public.ruleset_info', 'ruleset_id'), (select max(ruleset_id) from public.ruleset_info));

do $$
begin
  if (select count(*) from public.ruleset_info where name like 'SgRiichi 20%') <> 4 then raise exception 'expected 4 SgRiichi versions'; end if;
  if (select count(*) from public.ruleset_info where name like 'SgRiichi%' and is_selectable and current_date between effective_start and effective_end) <> 1 then raise exception 'expected 1 current SgRiichi version'; end if;
end $$;
