update public.ruleset_info r set name = v.name, description = v.description
from (values
  (14, 'SgRiichi 2025 (WRC + Aka)', 'Follows WRC 2025 rules, with three red fives. 25,000 start, uma 30/10/-10/-30, chombo 30,000.'),
  (15, 'SgRiichi 2021 (WRC + Aka)', 'Follows WRC 2017 rules, with three red fives. 25,000 start, uma 15/5/-5/-15, chombo 20,000.'),
  (16, 'SgRiichi 2022 (WRC + Aka)', 'Follows WRC 2022 rules, with three red fives. 25,000 start, uma 15/5/-5/-15, chombo 30,000.'),
  (17, 'SgRiichi 2024 (WRC + Aka)', 'Follows WRC 2022 rules, with three red fives. 25,000 start, uma 30/10/-10/-30, chombo 30,000.')
) as v(ruleset_id, name, description)
where r.ruleset_id = v.ruleset_id and r.name like 'SgRiichi 20%';

do $$
begin
  if (select count(*) from public.ruleset_info where name like 'SgRiichi 20__ (WRC + Aka)' and description is not null) <> 4 then raise exception 'expected 4 SgRiichi versions'; end if;
end $$;
