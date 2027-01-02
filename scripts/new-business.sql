-- Creates your real business, its shops and the owner, on the live server. Run it once.
-- 1. In the Supabase dashboard: Authentication > Users > Add user > Create new user.
--    Email: the owner's 10-digit mobile number followed by @login.invalid (for example 9876543210@login.invalid),
--    a strong password, and tick "Auto confirm user".
-- 2. Fill in the values below, then run all of this in the dashboard's SQL Editor.
-- Staff are added later from the app (shop name on Home > Staff). Never put real logins in this file in git.
do $$
declare
  owner_mobile text := '9876543210';          -- the number used for the login above
  owner_name   text := 'Owner name';
  business     text := 'Jai Ganesh Mobile';
  gstin        text := null;                  -- e.g. '27ABCDE1234F1Z5', or leave null and add it in the app
  -- Each shop: name and a short invoice code (1 to 4 capital letters or digits, fixed once bills are made).
  shops        jsonb := '[{"name": "Shop 1", "code": "S1"}, {"name": "Shop 2", "code": "S2"}]';

  login uuid;
  biz uuid;
  shop jsonb;
begin
  select id into login from auth.users where email = owner_mobile || '@login.invalid';
  if login is null then raise exception 'Make the login % first (step 1)', owner_mobile || '@login.invalid'; end if;
  if exists (select 1 from public.staff where user_id = login) then raise exception 'This login already has a business'; end if;

  insert into public.businesses (name, gstin) values (business, upper(gstin)) returning id into biz;
  for shop in select * from jsonb_array_elements(shops) loop
    insert into public.shops (business_id, name, invoice_code) values (biz, shop->>'name', upper(shop->>'code'));
  end loop;
  insert into public.staff (business_id, user_id, role, shop_id, name, phone)
  values (biz, login, 'owner', null, owner_name, owner_mobile);
  raise notice 'Done: % with % shop(s). Sign in to the app with % and the password you chose.',
    business, jsonb_array_length(shops), owner_mobile;
end $$;
