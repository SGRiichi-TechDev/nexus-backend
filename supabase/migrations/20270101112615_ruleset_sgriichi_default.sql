-- The community's usual rules: 25,000 start, aka-ari, uma 30/10/-10/-30, chombo 30,000. Any venue.
insert into public.ruleset_info
  (ruleset_id, name, initial_value, aka_id, aka, uma_cal, positional_uma_id, uma_p1, uma_p2, uma_p3, uma_p4,
   chombo_value, chombo_option, kiriage_mangan, multiple_ron, effective_start, effective_end, is_selectable, venue_id)
values
  (14, 'SgRiichi Default', 250, 2, 'Aka-Ari', 'positional', 2, 300, 100, -100, -300,
   300, 'Flat deduction', true, false, '2024-09-01', '9999-12-31', true, null);

select setval(pg_get_serial_sequence('public.ruleset_info', 'ruleset_id'), (select max(ruleset_id) from public.ruleset_info));
