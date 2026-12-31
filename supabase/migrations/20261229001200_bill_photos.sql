-- A photo for a vendor bill after it was saved: one that went in without a photo, or whose photo came out
-- unreadable. Owner only, because only the owner can open bill photos (they show what the stock cost).
-- A replaced photo stays in storage; the bill just stops pointing at it.
create function public.set_purchase_photo(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me public.staff;
  bill public.purchases;
  v_path text := p->>'photoPath';
begin
  select * into me from public.staff where user_id = auth.uid() and active and role = 'owner';
  select * into bill from public.purchases
  where id = (p->>'purchaseId')::uuid and business_id = me.business_id for update;
  if me.id is null or bill.id is null or bill.kind <> 'vendor_bill'
    or v_path is null or v_path not like me.business_id::text || '/%' then
    raise exception 'not_allowed';
  end if;
  update public.purchases set photo_path = v_path where id = bill.id;
end;
$$;

revoke execute on function public.set_purchase_photo(jsonb) from public, anon;
grant execute on function public.set_purchase_photo(jsonb) to authenticated;
