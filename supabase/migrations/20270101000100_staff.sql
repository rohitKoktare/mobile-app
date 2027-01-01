-- The owner adds staff, moves them between shops and switches logins off and on.
-- A login account cannot be made from SQL, so adding staff and setting a password go through the
-- `staff` Edge Function. It proves who is calling, then uses the service-only functions below,
-- which decide whether that person may do it.

create function private.owner_business(p_user uuid) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare biz uuid;
begin
  select business_id into biz from public.staff where user_id = p_user and active and role = 'owner';
  if biz is null then raise exception 'not_allowed'; end if;
  return biz;
end;
$$;
revoke execute on function private.owner_business(uuid) from public, anon, authenticated;

-- Before the login is made: may it be, and is there one left over from a save that stopped halfway?
create function public.check_new_staff(p_by uuid, p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  biz uuid := private.owner_business(p_by);
  mobile text := coalesce(p->>'phone', '');
  login text := mobile || '@login.invalid';
  login_user uuid;
  linked public.staff;
begin
  if coalesce(btrim(p->>'name'), '') = '' then raise exception 'name_needed'; end if;
  if mobile !~ '^[6-9][0-9]{9}$' then raise exception 'bad_mobile'; end if;
  if (p->>'id') is null then raise exception 'bad_request'; end if;
  if not exists (select 1 from public.shops
      where id = (p->>'shopId')::uuid and business_id = biz and active) then
    raise exception 'not_allowed';
  end if;

  select id into login_user from auth.users where email = login;
  select * into linked from public.staff where user_id = login_user or id = (p->>'id')::uuid
    order by (id = (p->>'id')::uuid) desc limit 1;
  if linked.id is not null then
    -- The same save sent again after a lost connection is fine. Anything else is a taken number.
    if linked.id <> (p->>'id')::uuid or linked.business_id <> biz then raise exception 'phone_used'; end if;
    if linked.user_id is distinct from login_user or linked.role <> 'staff'
        or linked.name <> btrim(p->>'name') or linked.shop_id <> (p->>'shopId')::uuid then
      raise exception 'staff_saved';
    end if;
  end if;
  return jsonb_build_object('login', login, 'userId', login_user);
end;
$$;

-- After the login is made: link it to the shop. Until this runs the login can see nothing.
create function public.add_staff(p_by uuid, p_user uuid, p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  biz uuid := private.owner_business(p_by);
  checked jsonb := public.check_new_staff(p_by, p);
begin
  if p_user is null or (checked->>'userId')::uuid is distinct from p_user then raise exception 'bad_request'; end if;
  insert into public.staff (id, business_id, user_id, role, shop_id, name, phone)
  values ((p->>'id')::uuid, biz, p_user, 'staff', (p->>'shopId')::uuid, btrim(p->>'name'), p->>'phone')
  on conflict (id) do nothing;
  return (p->>'id')::uuid;
exception when unique_violation then
  raise exception 'phone_used';
end;
$$;

-- Whose password is about to change. Staff only: an owner's login is never reset this way.
create function public.staff_login(p_by uuid, p_staff uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  biz uuid := private.owner_business(p_by);
  login_user uuid;
begin
  select user_id into login_user from public.staff
  where id = p_staff and business_id = biz and role = 'staff';
  if login_user is null then raise exception 'not_allowed'; end if;
  return login_user;
end;
$$;

revoke execute on function public.check_new_staff(uuid, jsonb), public.add_staff(uuid, uuid, jsonb),
  public.staff_login(uuid, uuid) from public, anon, authenticated;
grant execute on function public.check_new_staff(uuid, jsonb), public.add_staff(uuid, uuid, jsonb),
  public.staff_login(uuid, uuid) to service_role;

-- Name and shop. What they did before stays with the shop it was done in.
create function public.save_staff(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare biz uuid := private.owner_business(auth.uid());
begin
  if coalesce(btrim(p->>'name'), '') = '' then raise exception 'name_needed'; end if;
  if not exists (select 1 from public.shops
      where id = (p->>'shopId')::uuid and business_id = biz and active) then
    raise exception 'not_allowed';
  end if;
  update public.staff set name = btrim(p->>'name'), shop_id = (p->>'shopId')::uuid
  where id = (p->>'staffId')::uuid and business_id = biz and role = 'staff';
  if not found then raise exception 'not_allowed'; end if;
end;
$$;

-- Switched off, a login reads and saves nothing from that moment, even on a phone still signed in:
-- every access rule and every saving function checks `active`.
create function public.set_staff_active(p_staff uuid, p_active boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare biz uuid := private.owner_business(auth.uid());
begin
  if p_active is null then raise exception 'bad_request'; end if;
  update public.staff set active = p_active
  where id = p_staff and business_id = biz and role = 'staff';
  if not found then raise exception 'not_allowed'; end if;
end;
$$;

revoke execute on function public.save_staff(jsonb), public.set_staff_active(uuid, boolean) from public, anon;
grant execute on function public.save_staff(jsonb), public.set_staff_active(uuid, boolean) to authenticated;
