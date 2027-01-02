# Jai Ganesh: mobile shop app

## What it does
Runs a mobile phone and accessories business with more than one shop: stock, scan-to-bill
sales, vendor purchases, customers, pending payments, money flow and WhatsApp messages.

## Users
- Owner: sees everything, including purchase cost and profit, across all shops.
- Shop staff: make bills, add stock and take payments in their own shop. Never see cost or profit.

## Main screens
Tabs: Home, Stock, Customers, Money. Full-screen tasks: New bill, Add stock.
Laptop dashboard: reports, label printing, staff.

## Structure
- `apps/mobile`: Expo app (read its AGENTS.md before touching Expo APIs)
- `apps/dashboard`: React + Vite dashboard (not created yet)
- `packages/shared`: database types, money, GST totals, WhatsApp message text, phone numbers, English/Marathi
  text. Imports between files that the tests load need the `.ts` ending.
- `supabase/migrations`: database. `supabase/seed.sql`: demo shop for local use. `supabase/tests`: access tests.
- `designs/`: pictures of approved screens. `MOBILE-DESIGN.md`: design decisions.

## Commands (from the project folder)
- `npm run db:start` / `npm run db:stop`: local database (Docker must be running). `npm run db:reset`: reload the demo shop.
- `npm run mobile`: start the app. `npm run db:test` and `npm test`: tests.
- After changing the database: `npm run db:reset`, `npm run db:types`, `npm run db:test`.
- Going live (free Supabase + Expo APK, first owner, backups): see GO-LIVE.md.
- Demo logins, local only: 9000000001 (owner), 9000000002 (staff, Shop 1), password `demo-shop-1`.

## Business rules
- India, regular GST, one GSTIN. Simple bill is the default; GST invoice on request.
  Both are the same sale record and both count in GST reports. Never add a way to leave a sale out.
- Money is whole paise (integers). Prices to customers include tax.
- Bills are cancelled, never deleted. Invoice numbers run in sequence per shop per financial year.
- Phones are tracked one by one by IMEI (two IMEIs for dual SIM). Accessories are tracked by quantity.
- Every record has `business_id`; shop records also have `shop_id`. Enforce with row-level security.
- The app can only read tables. Every screen that saves gets its own database function.
- Staff add stock without any cost. The bill then waits (`purchases.total_paise` is null) until the owner enters it.
- Vendor cost is for one piece, before GST on a GST bill. Accessories without a maker's barcode get our own code (`A-0001`).
- Saves carry an id made on the phone, so a repeat after a lost connection is saved once.
- Staff log in with a mobile number, stored as `<number>@login.invalid`. Nobody can sign up by themselves.
- A sale (stock, IMEI, payment, due, invoice number) is one database function: all or nothing.
- GST is worked out per line: CGST = SGST = half, rounded. `create_sale` and `saleTotals` must stay the same.
- Taking a payment (`take_payment`) is one function: money in and a balance-lowering due, together.
  It credits the shop given, or (owner, all shops) the shop the customer owes the most.
- A return (`create_return`) is one function: credit note, stock back, due lowered first, then money back.
  The bill never changes.
- Credit notes have their own numbers per shop per financial year (`S1/26-27/C0001`) and are never changed
  or deleted. GST per line is what the bill charged minus what it would charge for what is kept
  (`returnTotals` = `create_return`).
- No cancel after a return, and no return after a cancel. Cancel only in the bill's own month, and not once
  the customer has paid towards the bill since (the shop would owe them with nothing paid back).
- WhatsApp is tap-to-send with a `wa.me` link. Promotions only with recorded consent.

## App rules
- Expo with Expo Router. Android first; avoid choices that would block iPhone later.
- Follow MOBILE-DESIGN.md and match the screens in `designs/`.
- Build one screen at a time and test it before the next.
- Tap targets at least 48 dp on Android and 44 pt on iPhone.
- Support larger text, safe areas, and light and dark mode.
- All visible text goes through English/Marathi translations.
- Bluetooth printing needs a development build; it does not work in Expo Go.
