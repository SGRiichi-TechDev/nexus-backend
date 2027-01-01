alter table public.event_info
  add column aka_id smallint references public.aka_lookup(aka_id);
comment on column public.event_info.aka_id is 'Aka setup the event was played with. Can differ from the ruleset default, e.g. WRC rules with aka. Blank if unknown or not applicable.';
