-- Additive fine-grained household member permissions: camera_view & lock_control.
-- Backward compatible: existing members inherit camera_view/lock_control from control.
update public.household_members
set perms = perms
  || case when perms ? 'camera_view' then '{}'::jsonb else jsonb_build_object('camera_view', coalesce((perms->>'control')::boolean, false)) end
  || case when perms ? 'lock_control' then '{}'::jsonb else jsonb_build_object('lock_control', coalesce((perms->>'control')::boolean, false)) end
where not (perms ? 'camera_view') or not (perms ? 'lock_control');

alter table public.household_members
  alter column perms set default '{"control": true, "camera_view": true, "lock_control": true, "invite": false, "settings": false}'::jsonb;

-- Invites supply explicit JSON and therefore do not use the column default.
create or replace function public.initialize_household_device_access()
returns trigger language plpgsql set search_path = public as $$
begin
  new.perms := jsonb_build_object(
    'camera_view', coalesce((new.perms->>'control')::boolean, false),
    'lock_control', coalesce((new.perms->>'control')::boolean, false)
  ) || new.perms;
  return new;
end;
$$;
revoke all on function public.initialize_household_device_access() from public, anon, authenticated;
drop trigger if exists household_device_access_defaults on public.household_members;
create trigger household_device_access_defaults before insert on public.household_members
  for each row execute function public.initialize_household_device_access();

-- Keep explicit restrictions when an older client edits other permissions.
create or replace function public.set_household_member_access(p_household uuid, p_user uuid, p_role text, p_perms jsonb)
returns void
language plpgsql security definer set search_path = public as $$
declare
  target public.household_members;
  clean jsonb;
begin
  if not public.is_household_owner(p_household) then raise exception 'forbidden' using errcode = 'P0001'; end if;
  if p_role not in ('owner', 'member', 'guest') then raise exception 'bad_role' using errcode = 'P0001'; end if;
  select * into target from public.household_members where household_id = p_household and user_id = p_user;
  if target.user_id is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if target.role = 'owner' and p_role <> 'owner'
     and (select count(*) from public.household_members where household_id = p_household and role = 'owner') <= 1 then
    raise exception 'last_owner' using errcode = 'P0001';
  end if;
  clean := jsonb_build_object(
    'control', p_role = 'owner' or coalesce((p_perms ->> 'control')::boolean, false),
    'camera_view', p_role = 'owner' or coalesce((p_perms ->> 'camera_view')::boolean,
        case when target.role = p_role then (target.perms ->> 'camera_view')::boolean end, (p_perms ->> 'control')::boolean, false),
    'lock_control', p_role = 'owner' or coalesce((p_perms ->> 'lock_control')::boolean,
        case when target.role = p_role then (target.perms ->> 'lock_control')::boolean end, (p_perms ->> 'control')::boolean, false),
    'invite', p_role = 'owner' or coalesce((p_perms ->> 'invite')::boolean, false),
    'settings', p_role = 'owner' or coalesce((p_perms ->> 'settings')::boolean, false)
  );
  if target.perms ? 'rooms' and p_role <> 'owner' then
    clean := jsonb_set(clean, '{rooms}', target.perms -> 'rooms');
  end if;
  update public.household_members set role = p_role, perms = clean
    where household_id = p_household and user_id = p_user;
end;
$$;
revoke all on function public.set_household_member_access(uuid, uuid, text, jsonb) from public, anon;
grant execute on function public.set_household_member_access(uuid, uuid, text, jsonb) to authenticated;
