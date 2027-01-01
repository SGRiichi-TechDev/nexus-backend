-- Not needed: an event's ruleset already says how uma is worked out (ruleset_info.uma_cal).
-- Already removed by hand in Supabase Singapore on 1 Jan 2027; this records it for every other database.
-- game_info keeps its own calculation_method and floating_scheme_id.
alter table public.event_info
  drop column if exists calculation_method,
  drop column if exists floating_scheme_id;
