-- Labels the columns that file 2 will remove. Labels only: nothing breaks and no data changes.
-- They show up as the column description in Supabase.
comment on column public.ruleset_info.aka                  is 'TO BE REMOVED. Use aka_id (aka_lookup). For a game, use game_info.aka_id.';
comment on column public.ruleset_info.oka                  is 'TO BE REMOVED. Always 0, no replacement.';
comment on column public.ruleset_info.chombo_option        is 'TO BE REMOVED. Decided in the frontend.';
comment on column public.ruleset_info.leftover_riichi_rule is 'TO BE REMOVED. Will go into details_json later.';
comment on column public.ruleset_info.more_details         is 'TO BE REMOVED. Not used.';
comment on column public.game_info.mode_id                 is 'TO BE REMOVED LATER, after the apps use event_id. Still filled for now.';
