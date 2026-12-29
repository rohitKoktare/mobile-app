-- Settings: the owner sets the business GSTIN and name, and each shop's name, address and phone.
-- These print on bills and GST invoices. Owner only. The invoice code is fixed once a shop exists,
-- because past invoice numbers are built from it, so it is shown in the app but never changed here.

create function public.save_business(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
  v_name text := nullif(trim(p->>'name'), '');
  v_gstin text := nullif(upper(trim(p->>'gstin')), '');
begin
  select * into me from public.staff where user_id = auth.uid() and active and role = 'owner';
  if me.id is null then raise exception 'not_allowed'; end if;
  if v_name is null then raise exception 'name_needed'; end if;
  if v_gstin is not null and v_gstin !~ '^[0-9]{2}[A-Z0-9]{13}$' then raise exception 'bad_gstin'; end if;
  update public.businesses set name = v_name, gstin = v_gstin where id = me.business_id;
end;
$$;

create function public.save_shop(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
  v_shop uuid := (p->>'shopId')::uuid;
  v_name text := nullif(trim(p->>'name'), '');
  v_address text := nullif(trim(p->>'address'), '');
  v_phone text := nullif(trim(p->>'phone'), '');
begin
  select * into me from public.staff where user_id = auth.uid() and active and role = 'owner';
  if me.id is null then raise exception 'not_allowed'; end if;
  if v_name is null then raise exception 'name_needed'; end if;
  if not exists (select 1 from public.shops where id = v_shop and business_id = me.business_id) then
    raise exception 'not_allowed';
  end if;
  update public.shops set name = v_name, address = v_address, phone = v_phone
  where id = v_shop and business_id = me.business_id;
end;
$$;

revoke execute on function public.save_business(jsonb), public.save_shop(jsonb) from public, anon;
grant execute on function public.save_business(jsonb), public.save_shop(jsonb) to authenticated;
