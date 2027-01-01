-- Aka setups (fixed list). New variants are added as rows.
create table public.aka_lookup (
  aka_id     smallint primary key,
  name       text not null unique,
  aka_3      smallint not null default 0 check (aka_3 >= 0),
  aka_5      smallint not null default 0 check (aka_5 >= 0),
  aka_7      smallint not null default 0 check (aka_7 >= 0),
  status     boolean not null default true,
  constraint aka_lookup_total_max check (aka_3 + aka_5 + aka_7 <= 3),
  constraint aka_lookup_counts_key unique (aka_3, aka_5, aka_7)
);
alter table public.aka_lookup enable row level security;
comment on table public.aka_lookup is 'Red-five style dora setups: number of red 3s, 5s and 7s.';

insert into public.aka_lookup (aka_id, name, aka_3, aka_5, aka_7) values
  (1, 'Aka-Nashi', 0, 0, 0),
  (2, 'Aka-Ari',   0, 3, 0);

-- Ruleset default. The old ruleset_info.aka column stays until the apps stop reading it.
alter table public.ruleset_info
  add column aka_id smallint references public.aka_lookup(aka_id);
update public.ruleset_info r set aka_id = a.aka_id
  from public.aka_lookup a where a.name = r.aka::text;

-- What was actually played. Nullable until the historic load fills them.
alter table public.game_info
  add column aka_id smallint references public.aka_lookup(aka_id),
  add column initial_value integer constraint game_info_initial_value_positive check (initial_value > 0);
comment on column public.game_info.initial_value is 'Starting score per player in hundreds (250 = 25,000). Overrides the ruleset default.';

-- Approval check: use the game's own starting score, else the ruleset default.
do $$
declare d text; n int;
begin
  select pg_get_functiondef('public.telegram_review(text,bigint,text,text,boolean)'::regprocedure) into d;
  n := (length(d) - length(replace(d, 'rs.initial_value*4', ''))) / length('rs.initial_value*4');
  if n <> 1 then raise exception 'telegram_review: expected 1 match, found %', n; end if;
  execute replace(d, 'rs.initial_value*4', 'coalesce(r.initial_value, rs.initial_value)*4');
end $$;
