-- Adds the venue details kept in Dataset Testing (venue tab). Only adds columns, so nothing breaks.
-- Can run any time before the venues are loaded. The load fills the values.
alter table public.venue
  add column country_code char(2) references public.country_lookup(country_code),
  add column city_code char(3) references public.city_lookup(city_code),
  add column timezone smallint check (timezone between -12 and 14),
  add column effective_start date,
  add column effective_end date,
  add constraint venue_dates_in_order check (effective_end >= effective_start);

comment on column public.venue.timezone is 'Hours ahead of UTC (Singapore = 8).';
comment on column public.venue.effective_end is '9999-12-31 means still open.';
