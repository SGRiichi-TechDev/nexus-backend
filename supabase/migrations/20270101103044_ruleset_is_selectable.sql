-- Lets a ruleset be hidden from the bot while it is still in force.
-- Players can pick a ruleset only if is_selectable is true AND today is within its dates.
alter table public.ruleset_info add column is_selectable boolean not null default false;

comment on column public.ruleset_info.is_selectable is 'Players may pick it. Always check the dates too: show a ruleset only if is_selectable is true and today is between effective_start and effective_end.';

update public.ruleset_info set is_selectable = true
where name in ('M League 2018', 'I Sports 2024', 'NUS 2024', 'WRC 2025');

do $$
begin
  if (select count(*) from public.ruleset_info where is_selectable) <> 4 then raise exception 'expected 4 selectable rulesets'; end if;
  if exists (select 1 from public.ruleset_info where is_selectable and effective_end < current_date) then raise exception 'an ended ruleset is selectable'; end if;
end $$;
