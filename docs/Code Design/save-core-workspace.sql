create or replace function public.save_core_workspace(
 p_expected_revision bigint, p_region_id smallint, p_as_of timestamptz,
 p_resources jsonb, p_slots jsonb, p_upgrades jsonb
) returns text language plpgsql security invoker set search_path = '' as $$
declare
 v_user uuid := auth.uid();
 v_revision bigint;
 v_surface integer;
begin
 if v_user is null then raise exception 'Authentication required'; end if;
 select save_revision into v_revision from public.player_saves where user_id=v_user for update;
 if not found then raise exception 'Import a game save first'; end if;
 if p_expected_revision is distinct from v_revision then
   raise exception 'Cloud workspace changed. Reload it before saving again.';
 end if;
 if p_region_id is null or p_region_id not between 1 and 4 or p_as_of is null
    or p_as_of < now() - interval '10 minutes' or p_as_of > now() + interval '2 minutes' then
   raise exception 'Invalid farming region or resource checkpoint time';
 end if;
 if jsonb_typeof(p_resources) is distinct from 'array' or jsonb_typeof(p_slots) is distinct from 'array'
    or jsonb_typeof(p_upgrades) is distinct from 'array' then raise exception 'Invalid Core workspace payload'; end if;
 if jsonb_array_length(p_resources) <> 9 or
    (select count(distinct (x->>'resource_type_id')::smallint) from jsonb_array_elements(p_resources) x) <> 9
    or exists(select 1 from jsonb_array_elements(p_resources) x
      where (x->>'resource_type_id')::smallint not between 1 and 9
       or jsonb_typeof(x->'resource_amt') is distinct from 'string'
       or jsonb_typeof(x->'resource_gain_rate') is distinct from 'string'
       or (x->>'resource_amt') !~ '^[0-9]+(\.[0-9]*)?([eE][+-]?[0-9]+)?$'
       or (x->>'resource_gain_rate') !~ '^[0-9]+(\.[0-9]*)?([eE][+-]?[0-9]+)?$')
 then raise exception 'Nine Fragment/Specimen balances and known nonnegative rates are required'; end if;
 select current_run_highest into v_surface from public.player_region_progression where user_id=v_user and region_id=1;
 if v_surface is null then raise exception 'Missing Surface progression'; end if;
 if jsonb_array_length(p_slots) <> 7 or
    (select count(distinct slot_number) from jsonb_to_recordset(p_slots) x(slot_number smallint,core_upgrade_id smallint,current_level integer)) <> 7
    or exists(
     select 1 from jsonb_to_recordset(p_slots) x(slot_number smallint,core_upgrade_id smallint,current_level integer)
     left join public.titan_slot_reference s using(slot_number)
     left join public.core_upgrade_cost_reference d using(core_upgrade_id)
     where s.slot_number is null or x.current_level is null or x.current_level < 0
        or (x.core_upgrade_id is null and (x.slot_number < 6 or x.current_level <> 0))
        or (x.core_upgrade_id is not null and (d.core_upgrade_id is null or d.component_type <> s.component_type
          or (d.sector_unlock > v_surface and not exists(select 1 from public.player_titan_components t
              where t.user_id=v_user and t.slot_number=x.slot_number and t.core_upgrade_id=x.core_upgrade_id and t.current_level=x.current_level))))
    ) or exists(select 1 from jsonb_to_recordset(p_slots) x(slot_number smallint,core_upgrade_id smallint)
      where slot_number>=6 and core_upgrade_id is not null group by core_upgrade_id having count(*)>1)
 then raise exception 'Invalid Titan layout'; end if;
 if jsonb_array_length(p_upgrades) <> (select count(*) from public.system_upgrade_cost_reference where upgrade_group in ('Crew','Compute','Reactor'))
    or (select count(distinct system_upgrade_id) from jsonb_to_recordset(p_upgrades) x(system_upgrade_id smallint,current_level integer)) <> jsonb_array_length(p_upgrades)
    or exists(select 1 from jsonb_to_recordset(p_upgrades) x(system_upgrade_id smallint,current_level integer)
      left join public.system_upgrade_cost_reference d using(system_upgrade_id)
      where d.system_upgrade_id is null or d.upgrade_group not in ('Crew','Compute','Reactor') or x.current_level is null or x.current_level < 0)
 then raise exception 'Invalid Core system upgrade list'; end if;
 insert into public.player_resources(user_id,resource_type_id,resource_amt,resource_gain_rate,last_update)
 select v_user,resource_type_id,resource_amt::numeric,resource_gain_rate::numeric,p_as_of
 from jsonb_to_recordset(p_resources) x(resource_type_id smallint,resource_amt text,resource_gain_rate text)
 on conflict(user_id,resource_type_id) do update set resource_amt=excluded.resource_amt,
 resource_gain_rate=excluded.resource_gain_rate,last_update=excluded.last_update;
 insert into public.player_titan_components(user_id,slot_number,core_upgrade_id,current_level)
 select v_user,slot_number,core_upgrade_id,current_level
 from jsonb_to_recordset(p_slots) x(slot_number smallint,core_upgrade_id smallint,current_level integer)
 on conflict(user_id,slot_number) do update set core_upgrade_id=excluded.core_upgrade_id,current_level=excluded.current_level;
 insert into public.player_system_upgrades(user_id,system_upgrade_id,current_level)
 select v_user,system_upgrade_id,current_level
 from jsonb_to_recordset(p_upgrades) x(system_upgrade_id smallint,current_level integer)
 on conflict(user_id,system_upgrade_id) do update set current_level=excluded.current_level;
 update public.player_saves set region_id=p_region_id,last_update=clock_timestamp()
 where user_id=v_user returning save_revision into v_revision;
 return v_revision::text;
end;
$$;
revoke all on function public.save_core_workspace(bigint,smallint,timestamptz,jsonb,jsonb,jsonb) from public,anon;
grant execute on function public.save_core_workspace(bigint,smallint,timestamptz,jsonb,jsonb,jsonb) to authenticated;