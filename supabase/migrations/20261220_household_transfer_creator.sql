-- Keep the household's creator FK aligned with ownership transfers.
-- Otherwise deleting the former owner's auth.users row cascades into the
-- shared household, including data belonging to other members.
create or replace function public.transfer_household_ownership(p_household uuid, p_to uuid)
returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if not public.is_household_owner(p_household) then raise exception 'forbidden' using errcode = 'P0001'; end if;
  if p_to = uid then raise exception 'bad_target' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.household_members where household_id = p_household and user_id = p_to) then
    raise exception 'not_found' using errcode = 'P0001';
  end if;
  update public.household_members
    set role = 'owner', perms = '{"control": true, "invite": true, "settings": true}'::jsonb
    where household_id = p_household and user_id = p_to;
  update public.household_members
    set role = 'member', perms = '{"control": true, "invite": true, "settings": true}'::jsonb
    where household_id = p_household and user_id = uid;
  update public.households set created_by = p_to where id = p_household;
end;
$$;

-- Repair homes transferred before this migration, while retaining a creator
-- who is still an owner. The selected owner is deterministic if several exist.
update public.households h
set created_by = (
  select m.user_id from public.household_members m
  where m.household_id = h.id and m.role = 'owner'
  order by m.joined_at, m.user_id limit 1
)
where not exists (
  select 1 from public.household_members current_owner
  where current_owner.household_id = h.id
    and current_owner.user_id = h.created_by
    and current_owner.role = 'owner'
) and exists (
  select 1 from public.household_members next_owner
  where next_owner.household_id = h.id and next_owner.role = 'owner'
);
