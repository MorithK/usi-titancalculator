-- Store the currently imported Spliced Crew state separately from permanent point purchases.
alter table public.player_crew_state
  add column spliced_crew jsonb,
  add column spliced_crew_imported_at timestamptz,
  add constraint player_crew_state_spliced_snapshot_check check (
    (spliced_crew is null and spliced_crew_imported_at is null) or
    (spliced_crew is not null and spliced_crew_imported_at is not null
      and jsonb_typeof(spliced_crew)='array'
      and jsonb_array_length(spliced_crew)=4
      and octet_length(spliced_crew::text)<=262144)
  );

create function public.import_player_snapshot_with_crew(
 p_resources jsonb, p_progression jsonb, p_titan_components jsonb,
 p_warps jsonb, p_crew_upgrades jsonb, p_import_string text,
 p_game_version text, p_compatibility_version integer, p_game_timestamp numeric,
 p_save_name text, p_reintegrations integer, p_crew_points jsonb,
 p_player_notes text, p_spliced_crew jsonb
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
 uid uuid := auth.uid();
 result jsonb;
 member jsonb;
 aspect jsonb;
 seen text[] := '{}';
 key text;
begin
 if uid is null then raise exception 'Authentication required.'; end if;
 if jsonb_typeof(p_spliced_crew) is distinct from 'array'
    or jsonb_array_length(p_spliced_crew)<>4
    or octet_length(p_spliced_crew::text)>262144
    or jsonb_typeof(p_crew_points) is distinct from 'object'
 then raise exception 'Incomplete Spliced Crew snapshot.'; end if;
 for member in select value from jsonb_array_elements(p_spliced_crew) loop
   key := member->>'saveKey';
   if key is null or key not in ('splice_first','splice_second','splice_third','splice_fourth')
      or key=any(seen) or jsonb_typeof(member->'active') is distinct from 'boolean'
      or jsonb_typeof(member->'aspects') is distinct from 'array'
      or jsonb_array_length(member->'aspects')<>4
   then raise exception 'Invalid Spliced Crew member.'; end if;
   seen := array_append(seen,key);
   if (select count(distinct a->>'name') from jsonb_array_elements(member->'aspects') a)<>4
      or not exists(select 1 from jsonb_array_elements(member->'aspects') a where a->>'name'='Discipline')
   then raise exception 'Invalid Spliced Crew aspects.'; end if;
   for aspect in select value from jsonb_array_elements(member->'aspects') loop
     if jsonb_typeof(aspect->'upgradeLevels') is distinct from 'object'
       or coalesce(aspect->>'level','') !~ '^[0-9]+$'
       or coalesce(aspect->>'highestLevel','') !~ '^[0-9]+$'
     then raise exception 'Invalid Spliced Crew aspect.'; end if;
   end loop;
 end loop;
 result := public.import_player_snapshot_with_notes(p_resources,p_progression,p_titan_components,p_warps,p_crew_upgrades,p_import_string,p_game_version,p_compatibility_version,p_game_timestamp,p_save_name,p_reintegrations,p_crew_points,p_player_notes);
 update public.player_crew_state set spliced_crew=p_spliced_crew,spliced_crew_imported_at=last_update where user_id=uid;
 if not found then raise exception 'Unable to persist Spliced Crew.'; end if;
 return result || jsonb_build_object('spliced_crew_imported',4);
end;
$$;
revoke all on function public.import_player_snapshot_with_crew(jsonb,jsonb,jsonb,jsonb,jsonb,text,text,integer,numeric,text,integer,jsonb,text,jsonb) from public,anon;
grant execute on function public.import_player_snapshot_with_crew(jsonb,jsonb,jsonb,jsonb,jsonb,text,text,integer,numeric,text,integer,jsonb,text,jsonb) to authenticated;
