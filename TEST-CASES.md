# Test cases: mobile shop app

Written for the person building the app and the shop team running the trial. Each case says who signs in,
what to set up, the exact taps and what should happen. Run them on an Android phone with Expo Go (or the
development build), against the demo shop on the builder's laptop.

## How to use this
- **Logins (demo shop, local only):** owner `9000000001`, staff `9000000002` (Shop 1), password
  `demo-shop-1`. Never put a real shop's login or password in this file.
- **Order:** run every **P1** case first: that is the smoke test before the shop trial and after any big
  change. Then P2 (the rest of normal work), then P3 (rare cases, looks, accessibility).
- **Data:** many cases change the demo data (bills, stock, dues). Where a case starts with "demo data freshly
  reloaded", the builder reloads it first (`npm run db:reset`), so totals match the case.
- **Returns** use the demo bill S1/26-27/0001 and bills made in the case; most start from freshly reloaded demo data.
- **Recording:** write Pass or Fail next to the id, and for a Fail what you saw instead (a screenshot helps).
- **"Automated"** names the automatic test that already checks the same rule (`npm test`, `npm run db:test`),
  or says manual. A manual Pass is still needed for what a person sees.
- The app is in English and Marathi. Texts in quotes are the English words on screen.

## Summary
| Area | Ids | Cases | P1 | P2 | P3 |
|---|---|---|---|---|---|
| [Sign in, account, roles and app-wide behaviour](#gen-sign-in-account-roles-and-app-wide-behaviour) | GEN-… | 49 | 15 | 24 | 10 |
| [Home, Money, vendors and Pay vendor](#hmv-home-money-vendors-and-pay-vendor) | HMV-… | 44 | 19 | 20 | 5 |
| [New bill](#nb-new-bill) | NB-… | 50 | 26 | 19 | 5 |
| [Bills: view, WhatsApp, cancel](#bl-bills-view-whatsapp-cancel) | BL-… | 33 | 20 | 8 | 5 |
| [Returns and credit notes](#rt-returns-and-credit-notes) | RT-… | 14 | 7 | 5 | 2 |
| [Add stock, purchase costs, vendor bills and bill photos](#as-add-stock-purchase-costs-vendor-bills-and-bill-photos) | AS-… | 48 | 20 | 20 | 8 |
| [Stock tab and item screen](#st-stock-tab-and-item-screen) | ST-… | 44 | 20 | 19 | 5 |
| [Labels (PDF / PNG)](#lb-labels-pdf--png) | LB-… | 16 | 5 | 7 | 4 |
| [Customers, Take payment and the Customer report](#cu-customers-take-payment-and-the-customer-report) | CU-… | 44 | 17 | 19 | 8 |
| [Settings](#se-settings) | SE-… | 37 | 16 | 10 | 11 |
| [Staff](#sf-staff) | SF-… | 11 | 7 | 3 | 1 |
| **All** | | **390** | **172** | **154** | **64** |

**Smoke test (all P1):** GEN-01, GEN-02, GEN-06, GEN-12, GEN-16, GEN-18, GEN-23, GEN-24, GEN-25, GEN-28, GEN-29, GEN-44, GEN-X01, GEN-X02, GEN-X03, HMV-01, HMV-02, HMV-03, HMV-04, HMV-05, HMV-07, HMV-13, HMV-14, HMV-15, HMV-16, HMV-20, HMV-22, HMV-25, HMV-26, HMV-27, HMV-28, HMV-29, HMV-30, HMV-33, NB-01, NB-02, NB-03, NB-04, NB-05, NB-11, NB-12, NB-13, NB-14, NB-15, NB-16, NB-18, NB-19, NB-20, NB-22, NB-23, NB-24, NB-25, NB-27, NB-33, NB-34, NB-35, NB-36, NB-37, NB-38, NB-41, BL-01, BL-02, BL-03, BL-04, BL-05, BL-06, BL-07, BL-09, BL-11, BL-12, BL-13, BL-14, BL-15, BL-16, BL-17, BL-18, BL-19, BL-20, BL-21, BL-33, RT-01, RT-02, RT-03, RT-04, RT-06, RT-11, RT-12, AS-01, AS-02, AS-03, AS-05, AS-06, AS-07, AS-08, AS-09, AS-11, AS-14, AS-18, AS-19, AS-20, AS-22, AS-23, AS-24, AS-25, AS-27, AS-28, AS-X03, ST-01, ST-02, ST-03, ST-04, ST-05, ST-06, ST-07, ST-09, ST-10, ST-14, ST-16, ST-17, ST-19, ST-20, ST-21, ST-22, ST-23, ST-24, ST-25, ST-26, LB-01, LB-02, LB-03, LB-04, LB-12, CU-01, CU-02, CU-03, CU-06, CU-13, CU-14, CU-15, CU-16, CU-17, CU-18, CU-21, CU-22, CU-27, CU-29, CU-30, CU-34, CU-37, SE-01, SE-02, SE-04, SE-05, SE-07, SE-08, SE-11, SE-12, SE-14, SE-15, SE-17, SE-18, SE-21, SE-22, SE-28, SE-29, SF-01, SF-02, SF-03, SF-05, SF-07, SF-08, SF-09.

## GEN Sign in, account, roles and app-wide behaviour

### GEN-01 Owner signs in with the demo login and lands on Home
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Standard setup: Android phone running the app from `npm run mobile` (Expo Go, same Wi-Fi as the laptop). The builder loaded the local demo shop today with `npm run db:reset` and nothing has been sold or paid since. Phone online, app in English, light mode. Signed out.

1. Open the app.
2. On the Sign in screen, check it shows: title "Sign in", a "Mobile number" field with "+91" in front, a "Password" field with a "Show" button, an orange "Sign in" button, the grey note "Forgot your password? Ask the shop owner to set a new one." and "EN / मराठी" at the top right.
3. Type 9000000001 in "Mobile number".
4. Type demo-shop-1 in "Password".
5. Tap "Sign in".

**Expected:** The button reads "Signing in" with a spinner for a moment, then Home opens with no further tap. Header: "Shop 1" with a down arrow, and "EN / मराठी". "Sold today" ₹48,250 with a bar and legend Cash ₹18,400, UPI and card ₹21,850, Pending ₹8,000. Rows: "Customers owe you" / "14 customers" / ₹62,300; "You owe vendors" / "3 vendors" / ₹1,18,202; "Running low" / "At or below the limit you set" / "6 items". No "Cost not entered" row (no bill is waiting for a cost). "Add stock" and the orange "New bill" button sit at the bottom. Tabs Home, Stock, Customers, Money always show their labels. Amounts use Indian grouping and show no paise when there are none.

**Automated:** supabase/tests/access_and_home.test.sql (Home numbers, owner access); the sign-in steps are manual

### GEN-02 Staff signs in and sees only Shop 1, with no vendor money
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Standard setup (demo shop loaded today, nothing sold since). Signed out.

1. Type 9000000002 in "Mobile number" and demo-shop-1 in "Password".
2. Tap "Sign in".
3. Look at the Home header and every row on Home.

**Expected:** Home opens with header "Shop 1". "Sold today" ₹48,250 (Cash ₹18,400, UPI and card ₹21,850, Pending ₹8,000). "Customers owe you" ₹62,300 / "14 customers". "Running low" "6 items". There is NO "You owe vendors" row and NO "Cost not entered" row. "Add stock" and "New bill" are shown.

**Automated:** supabase/tests/access_and_home.test.sql ('staff: Home numbers, without vendor amounts', 'staff: only their own shop')

### GEN-03 Mobile number is accepted in the usual written forms
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Standard setup. Signed out.

1. In "Mobile number" type +91 90000 00001, type demo-shop-1 in "Password", tap "Sign in".
2. Tap "Shop 1" in the Home header and check the sheet says "Demo Owner, Owner". Tap "Sign out".
3. Repeat with 09000000001.
4. Repeat with 90000-00001.
5. Repeat with 919000000001.

**Expected:** Each form signs in as Demo Owner and opens Home. "Enter a 10-digit mobile number" never appears. (The app removes spaces, dashes, a +91 or 91 in front, and a leading 0.)

**Automated:** packages/shared/src/shared.test.ts ('mobile numbers are cleaned up, others are refused')

### GEN-04 Empty fields are caught before anything is sent
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Standard setup. Signed out, both fields empty.

1. Tap "Sign in" with both fields empty.
2. Type 9000000001 in "Mobile number", leave "Password" empty, tap "Sign in".
3. Clear "Mobile number", type demo-shop-1 in "Password", tap "Sign in".

**Expected:** Step 1: red "Enter a 10-digit mobile number" under Mobile number and red "Enter your password" under Password; both boxes get a red border; the button never changes to "Signing in". Step 2: only "Enter your password". Step 3: only "Enter a 10-digit mobile number". The app stays on Sign in every time.

**Automated:** manual

### GEN-05 Numbers that are not Indian mobile numbers are refused on the phone
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Standard setup. Signed out. Turn on airplane mode (Wi-Fi off): if a number got past the check, the app would try to go online and say "No internet connection".

1. Type 12345 in "Mobile number", demo-shop-1 in "Password", tap "Sign in".
2. Type the demo owner number with one extra digit added at the end (11 digits), tap "Sign in".
3. Type any 10 digits that start with 1, 2, 3, 4 or 5, tap "Sign in".
4. Turn airplane mode off.

**Expected:** Steps 1 to 3: each shows red "Enter a 10-digit mobile number" under Mobile number. "No internet connection" never appears, which shows nothing was sent. The app stays on Sign in.

**Automated:** packages/shared/src/shared.test.ts ('mobile numbers are cleaned up, others are refused')

### GEN-06 A wrong password or an unknown number gets the same plain message
**Who:** both · **Priority:** P1 · **Kind:** security  
**Before you start:** Standard setup. Signed out.

1. Type 9000000001. In "Password", type the demo password with one extra letter at the end. Tap "Sign in".
2. Correct the password to demo-shop-1 and tap "Sign in".
3. Sign out ("Shop 1" in the header, then "Sign out").
4. Type a 10-digit number that starts with 6 to 9 and is not one of the two demo logins. Type demo-shop-1. Tap "Sign in".

**Expected:** Step 1: after "Signing in", red "The mobile number or password is not right" appears just above the "Sign in" button. Both fields keep what was typed and the app stays on Sign in. Step 2: Home opens. Step 4: exactly the same message "The mobile number or password is not right". The app does not say whether that number has a login and never offers to create one.

**Automated:** manual

### GEN-07 Show / Hide password and moving between fields with the keyboard
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Standard setup. Signed out.

1. Type demo-shop-1 in "Password".
2. Tap "Show".
3. Tap "Hide".
4. Tap "Mobile number", type 9000000001 and press the keyboard's Next key (if the keyboard shows one).
5. With the cursor in "Password", press the keyboard's Go / Enter key.

**Expected:** Step 1: the password shows as dots. Step 2: the password is readable and the button now says "Hide". Step 3: dots again and the button says "Show". Step 4: the cursor jumps to Password. Step 5: signs in the same way as tapping "Sign in". The Show/Hide button is easy to hit (at least 48 dp tall).

**Automated:** manual

### GEN-08 Double-tapping Sign in only tries once
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Standard setup. Signed out.

1. Enter 9000000001 and demo-shop-1.
2. Tap "Sign in" two or three times very quickly.
3. Sign out. Enter 9000000001 and the demo password with one extra letter at the end. Tap "Sign in" twice quickly.

**Expected:** Step 2: the button shows "Signing in" with a spinner and ignores the extra taps. Home opens once, with no flicker back to Sign in and no error. Step 3: "The mobile number or password is not right" appears once, and there is no "Too many tries" message.

**Automated:** manual

### GEN-09 Signing in without internet says so and works once back online
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Standard setup. Signed out. Airplane mode on (Wi-Fi off).

1. Enter 9000000002 and demo-shop-1, tap "Sign in".
2. Turn airplane mode off and wait for Wi-Fi.
3. Tap "Sign in" again.

**Expected:** Step 1: red "No internet connection" above the button. The app stays on Sign in and the typed number and password remain. Step 3: Home opens for Shop 1.

**Automated:** manual

### GEN-10 Too many sign-in attempts are slowed down (builder only)
**Who:** both · **Priority:** P3 · **Kind:** security  
**Before you start:** Builder's laptop and phone. Locally, sign-in is limited to 30 attempts per 5 minutes from one network address (supabase/config.jsonc, auth.rate_limit.sign_in_sign_ups). Every phone on the same Wi-Fi is blocked while the limit applies, so do this when nobody else is testing.

1. Type 9000000001 and the demo password with one extra letter at the end.
2. Tap "Sign in" again and again, waiting for each answer, more than 30 times within 5 minutes.
3. Wait 5 minutes, then sign in with demo-shop-1.

**Expected:** Once the limit is reached, the message changes from "The mobile number or password is not right" to "Too many tries. Wait a few minutes and try again." After the wait, the correct password signs in normally.

**Automated:** manual

### GEN-11 Nobody can create a login or reset a password from the app
**Who:** both · **Priority:** P2 · **Kind:** security  
**Before you start:** Standard setup. Signed out.

1. Look over the whole Sign in screen, scrolling if needed, in English and then in Marathi (tap "EN / मराठी").
2. Tap the grey note under the button.

**Expected:** There is no sign-up, create-account or reset-password link or button. The only help is the plain note "Forgot your password? Ask the shop owner to set a new one." (Marathi: "पासवर्ड विसरलात? दुकान मालकांना नवीन पासवर्ड सेट करायला सांगा."), and tapping it does nothing. Together with GEN-06 step 4, an unknown number is simply refused.

**Automated:** manual (sign-up is turned off in supabase/config.jsonc: auth.enable_signup = false)

### GEN-12 The login is remembered after closing the app and restarting the phone
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Standard setup. Signed in as owner (9000000001), Home showing "Shop 1".

1. Swipe the app away from Recent apps (or force stop Expo Go).
2. Open the app again.
3. Restart the phone, then open the app again.

**Expected:** Each time the blue splash screen shows briefly, then Home opens directly on "Shop 1" with its numbers. There is no Sign in screen, no password prompt and no blank white screen in between.

**Automated:** manual

### GEN-13 The login keeps working after more than an hour in the background
**Who:** staff · **Priority:** P2 · **Kind:** functional  
**Before you start:** Standard setup. Signed in as staff (9000000002) on Home. The phone stays online.

1. Press the phone's Home button and leave the app in the background for more than 1 hour.
2. Bring the app back.
3. Pull down on Home to refresh.
4. Open the Customers tab and tap "Sunita Jadhav".

**Expected:** The app comes back still signed in. The refresh finishes without the "Could not refresh. These numbers may be old." warning. The customer screen loads (₹12,500 pending). The Sign in screen never appears.

**Automated:** manual

### GEN-14 Opening the app offline after the login has expired keeps the login
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Standard setup. Signed in as owner with "Shop 2" chosen in the shop sheet. The app has been closed or in the background for more than 1 hour, so the short-term login has expired.

1. Turn on airplane mode.
2. Force-close the app and open it again. Wait; the splash screen can stay for up to about 30 seconds while the app tries to connect.
3. Tap "Try again" while still offline.
4. Turn airplane mode off, wait for Wi-Fi, and tap "Try again".

**Expected:** Step 2: a full screen with "No internet connection", "Check the Wi-Fi or mobile data, then try again." and a "Try again" button. No tabs and no Sign in screen. Step 3: the same screen stays. Step 4: Home opens signed in as the owner, still on "Shop 2", without asking for the password. The login was not thrown away because the internet was off.

**Automated:** manual

### GEN-15 Opening the app offline soon after signing in blocks billing until it reconnects
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Standard setup. Signed in as owner less than 30 minutes ago.

1. Turn on airplane mode.
2. Force-close the app and open it again.
3. Look at the Home tab.
4. Turn airplane mode off, wait for Wi-Fi, and tap "Try again".

**Expected:** Step 3: the Home tab shows "No internet connection", "Check the Wi-Fi or mobile data, then try again." and "Try again". The header shows only "EN / मराठी" (no shop name). "Add stock" and "New bill" are not shown, so no bill can be started offline. Step 4: the shop name, today's numbers and both buttons appear.

**Automated:** manual

### GEN-16 Sign out goes back to Sign in and Back cannot undo it
**Who:** owner · **Priority:** P1 · **Kind:** security  
**Before you start:** Standard setup. Signed in as owner on Home.

1. Tap "Shop 1" in the Home header.
2. Tap "Sign out".
3. Press the Android Back button.
4. Open the app again from the launcher.

**Expected:** Step 2: the Sign in screen appears with empty fields. Step 3: the app goes to the launcher and does not return to Home or the shop sheet. Step 4: the Sign in screen again; the person is still signed out.

**Automated:** manual

### GEN-17 Sign out works without internet
**Who:** owner · **Priority:** P3 · **Kind:** negative  
**Before you start:** Standard setup. Signed in as owner on Home.

1. Turn on airplane mode.
2. Tap "Shop 1" in the header, then "Sign out".
3. Turn airplane mode off and sign in as staff (9000000002, demo-shop-1).

**Expected:** Step 2: the Sign in screen appears within a few seconds with no error and no hang. Step 3: the staff login opens Home on "Shop 1".

**Automated:** manual

### GEN-18 Shared phone: after the owner signs out, staff see nothing of the owner's
**Who:** both · **Priority:** P1 · **Kind:** security  
**Before you start:** Standard setup. One phone used by both logins. Signed in as owner.

1. Owner: tap the shop name in the header and choose "All shops".
2. Owner: open the Money tab ("Vendors you owe" list shows) and Stock > "Phone A15, 6 GB, 128 GB, blue" ("Last cost" shows).
3. Owner: Home > "All shops" in the header > "Sign out".
4. Sign in as staff (9000000002, demo-shop-1).
5. Staff: check the Home header, then tap it and close the sheet with "Close" (do not tap a shop).
6. Staff: open the Money tab, then Stock > "Phone A15, 6 GB, 128 GB, blue".
7. Staff: sign out, then sign in as owner again.

**Expected:** Step 4: Home shows "Shop 1", not "All shops", and has no "You owe vendors" row. Step 5: the sheet lists only "Shop 1". Step 6: Money shows no "Paid to vendors" row and no vendor list, not even for a moment from the owner's visit. The phone item has no "Last cost". Step 7: the owner is back on "All shops", their last choice.

**Automated:** manual (cache cleared on sign-out in apps/mobile/src/providers/session.tsx); access rules: supabase/tests/access_and_home.test.sql

### GEN-19 A login that has been switched off sees no shop data (builder only)
**Who:** staff · **Priority:** P2 · **Kind:** security  
**Before you start:** Builder's laptop with local Supabase Studio open (SQL editor). Staff (9000000002) signed in on the phone.

1. In Studio run: update public.staff set active = false where name = 'Demo Staff';
2. On the phone, leave the app for more than 30 seconds and come back (or force-close and reopen).
3. Sign out (the button on Home) and sign in again as staff.
4. Open the Stock, Customers and Money tabs.
5. Restore in Studio: update public.staff set active = true where name = 'Demo Staff'; then sign in as staff again.

**Expected:** Steps 2 and 3: Home shows "This login is not linked to a shop. Ask the shop owner to add you." with a "Sign out" button. There is no shop name, no "Add stock" and no "New bill". Signing in itself still works. Step 4: no shop data anywhere: Stock says "No products yet", Customers says "No customers yet", and Money shows ₹0. Step 5: everything works normally again on Shop 1.

**Automated:** supabase/tests/access_and_home.test.sql ('left the shop: no customers', 'left the shop: no shops')

### GEN-20 Owner's shop sheet shows the shops, the role and the owner's actions
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Standard setup. Signed in as owner on Home ("Shop 1").

1. Tap "Shop 1" in the Home header.
2. Drag the sheet up, then let it settle.
3. Tap "Business & shops".
4. Tap "Back" at the top right.

**Expected:** Step 1: a sheet rises over Home, about 60% of the screen tall. Title "Shop and login", then "Demo Owner, Owner". Choices: "Shop 1" in blue with a check mark, "Shop 2", "All shops". Buttons: "Business & shops", "Staff", "Sign out", "Close". The sheet has no language control; language is changed with "EN / मराठी" in the Home header. Step 2: the sheet can grow to full height. Step 3: the "Business & shops" screen opens with "Business name" Demo Mobiles, "GSTIN" 27AAAAA0000A1Z5, and under "Shops" the rows Shop 1 (S1) and Shop 2 (S2). Step 4: goes back with no blank or frozen screen.

**Automated:** manual

### GEN-21 Closing the shop sheet without choosing changes nothing
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Standard setup. Signed in (owner, then staff), on Home.

1. Tap the shop name, then tap "Close".
2. Tap the shop name, then swipe the sheet down.
3. Tap the shop name, drag it to full height, then press Android Back.

**Expected:** The sheet closes each time. The header still shows the same shop, and next time the same shop has the check mark. Nothing else changes.

**Automated:** manual

### GEN-22 Double-tapping a shop in the sheet switches once and stays on Home
**Who:** owner · **Priority:** P3 · **Kind:** negative  
**Before you start:** Standard setup. Signed in as owner on Home ("Shop 1").

1. Tap "Shop 1" in the header.
2. Double-tap "Shop 2" very quickly.

**Expected:** The sheet closes once and Home shows "Shop 2". The app stays on Home: it does not go to the launcher, does not go back further, and shows no error. Set it back to "Shop 1" afterwards.

**Automated:** manual

### GEN-23 Owner switches to Shop 2 and Home shows only Shop 2's numbers
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Standard setup (demo shop loaded today, nothing sold since). Signed in as owner on Home ("Shop 1").

1. Tap "Shop 1" in the header.
2. Tap "Shop 2".
3. Tap "Shop 2" in the header again.

**Expected:** Step 2: the sheet closes by itself and the header reads "Shop 2". "Sold today" ₹0 with "No bills yet today" (no bar). "Customers owe you" ₹1,500 / "1 customer". "You owe vendors" ₹0 / "0 vendors". "Running low" "0 items". Step 3: "Shop 2" has the check mark.

**Automated:** supabase/tests/access_and_home.test.sql

### GEN-24 Owner chooses All shops and Home adds both shops together correctly
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Standard setup (demo shop loaded today, nothing sold since). Signed in as owner on Home.

1. Tap the shop name in the header.
2. Tap "All shops".

**Expected:** The header reads "All shops". "Sold today" ₹48,250 (Cash ₹18,400, UPI and card ₹21,850, Pending ₹8,000). "Customers owe you" ₹63,800 / "14 customers": Santosh Mane owes ₹800 at Shop 1 and ₹1,500 at Shop 2 and is counted once. "You owe vendors" ₹1,18,202 / "3 vendors". "Running low" "6 items".

**Automated:** supabase/tests/access_and_home.test.sql ('owner: all shops together')

### GEN-25 The chosen shop applies to the Stock, Customers and Money tabs
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Standard setup (demo shop loaded today, nothing sold since). Signed in as owner with "Shop 1" chosen.

1. Stock tab: note the piece count next to the title and the row "Phone A15, 6 GB, 128 GB, blue".
2. Customers tab: note the first rows and Santosh Mane's amount.
3. Money tab, "Today" chosen: note the rows and the "Vendors you owe" list.
4. Go to Home, tap the shop name, choose "Shop 2", and repeat steps 1 to 3.
5. Choose "All shops" and repeat steps 1 and 2.

**Expected:** Shop 1: Stock shows "98 pieces"; Phone A15 shows 3 with hint "₹48,250, Shop 2 has 1". Customers: first row Sunita Jadhav ₹12,500 in red, then Ganesh Patil ₹8,000; Santosh Mane ₹800. Money: "Sold" ₹48,250 "1 bill", "Cash in" ₹18,400, "UPI and card in" ₹21,850, "Paid to vendors" ₹0; vendors Demo Vendor 1 ₹72,000, Demo Vendor 2 ₹31,202, Demo Vendor 3 ₹15,000. Shop 2: Stock "121 pieces"; Phone A15 shows 1 with "₹48,250, Shop 1 has 3". Customers: first row Santosh Mane ₹1,500 and nobody else shows an amount. Money: "Sold" ₹0 "0 bills", "Cash in" ₹0, "UPI and card in" ₹0, and no vendor shows an amount owed. All shops: Stock "219 pieces"; Phone A15 shows 4 with hint "₹48,250" only. Customers: Sunita Jadhav ₹12,500 first; Santosh Mane ₹2,300.

**Automated:** supabase/tests/stock.test.sql, supabase/tests/customers.test.sql, supabase/tests/money.test.sql

### GEN-26 The chosen shop is remembered after the app restarts
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Standard setup. Signed in as owner.

1. Choose "Shop 2" in the shop sheet.
2. Force-close the app and open it again.
3. Choose "All shops", then force-close and reopen.
4. Choose "Shop 1" again to finish.

**Expected:** After step 2 the header shows "Shop 2". After step 3 it shows "All shops", with the matching numbers (see GEN-23 and GEN-24).

**Automated:** manual

### GEN-27 The shop in view carries into New bill and Add stock
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Standard setup. Owner signed in. Allow the camera if New bill asks ("Allow camera").

1. Owner: choose "Shop 2" in the shop sheet, then tap "New bill".
2. Tap "Close", then tap "Add stock".
3. Tap "Close". Choose "All shops" in the shop sheet, then tap "New bill".
4. Tap "Close", tap "Add stock", and tap "Save stock" without filling anything.
5. Sign out, sign in as staff (9000000002), tap "New bill", then "Close" and "Add stock".

**Expected:** Step 1: title "New bill" with subtitle "Shop 2"; "Selling from" shows Shop 1 / Shop 2 with Shop 2 selected. Step 2: "Add stock" with subtitle "Shop 2"; "Which shop?" has Shop 2 selected. Step 3: subtitle "Shop 1", and "Selling from" has Shop 1 selected; a bill always belongs to one shop. Step 4: no subtitle, "Which shop?" has nothing selected, and "Save stock" shows red "Choose the shop". Step 5: staff see subtitle "Shop 1" on both screens and no "Selling from" or "Which shop?" choice.

**Automated:** supabase/tests/sales.test.sql ('staff cannot sell from another shop'), supabase/tests/add_stock.test.sql ('staff cannot add to another shop')

### GEN-28 Staff shop sheet: their own shop only, with no owner actions
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Standard setup. Signed in as staff (9000000002) on Home.

1. Tap "Shop 1" in the Home header.
2. Tap "Shop 1" in the sheet.

**Expected:** Step 1: "Shop and login", then "Demo Staff, Staff". Only one choice, "Shop 1", with the check mark. No "Shop 2", no "All shops". Buttons are only "Sign out" and "Close"; there is no "Business & shops". Step 2: the sheet closes and Home stays on "Shop 1".

**Automated:** supabase/tests/access_and_home.test.sql ('staff: only their own shop')

### GEN-29 Staff never see purchase cost, vendor money or owner-only screens
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Standard setup. Signed in as staff (9000000002).

1. Home: read every row.
2. Money tab: read the whole screen.
3. Customers tab: look at the header next to "Customers".
4. Stock tab: look at the row "Phone A15, 6 GB, 128 GB, blue", then open it.
5. Customers tab: find Santosh Mane.

**Expected:** Step 1: no "You owe vendors" and no "Cost not entered". Step 2: only "Sold", "Cash in" and "UPI and card in". No "Paid to vendors" row, no "Vendors you owe" heading, no vendor search or list. Step 3: no report icon (the owner's "Customer report" button is missing). Step 4: the row shows 3 with hint "₹48,250" only, with no "Shop 2 has 1". The item screen has no "Last cost" row, and "In each shop" lists only Shop 1. Step 5: Santosh Mane shows ₹800; Shop 2's ₹1,500 never appears.

**Automated:** supabase/tests/access_and_home.test.sql, supabase/tests/stock.test.sql ('staff never see the cost'), supabase/tests/money.test.sql ('staff never see money paid to vendors'), supabase/tests/vendors.test.sql

### GEN-30 The owner sees the owner-only parts
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Standard setup. Signed in as owner with "Shop 1" chosen.

1. Money tab.
2. Customers tab: tap the report icon at the top right.
3. Stock tab: open "Phone A15, 6 GB, 128 GB, blue".
4. Home: tap "Shop 1" in the header.

**Expected:** Step 1: a "Paid to vendors" ₹0 row, and under "Vendors you owe" a search box and Demo Vendor 1 ₹72,000, Demo Vendor 2 ₹31,202, Demo Vendor 3 ₹15,000 in red. Step 2: the "Customer report" screen opens. Step 3: "Last cost" ₹43,000 is shown. Step 4: the sheet has "Business & shops".

**Automated:** supabase/tests/stock.test.sql ('the owner sees the last cost'), supabase/tests/money.test.sql ('the owner sees money paid out to vendors')

### GEN-31 Staff cannot use owner-only screens even by opening them directly (builder only)
**Who:** staff · **Priority:** P2 · **Kind:** security  
**Before you start:** Builder's laptop: the browser version of the app (press w in the terminal running `npm run mobile`). Signed in there as staff (9000000002, demo-shop-1).

1. Change the address in the browser so it ends in /settings and press Enter.
2. Tap "Save business" without changing anything.
3. Change the address to end in /purchase-costs.
4. Change the address to end in /customers/report and wait a few seconds.
5. Sign in as owner and open "Business & shops".

**Expected:** Step 1: even if the screen opens, the "Shops" list shows only Shop 1. Step 2: red "This login is not allowed to do that"; nothing is saved. Step 3: the "Cost not entered" screen says "Every bill has its cost", because staff cannot read any vendor bill. Step 4: "This could not be loaded" with "Try again. If it keeps happening, tell the shop owner." and no customer spend shown. Step 5: Business name is still Demo Mobiles with GSTIN 27AAAAA0000A1Z5.

**Automated:** supabase/tests/settings.test.sql ('staff cannot edit the business'), supabase/tests/customer_report.test.sql ('staff cannot open the report'), supabase/tests/access_and_home.test.sql ('staff: no vendor bills')

### GEN-32 Pull-to-refresh on Home without internet keeps the old numbers and warns
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Standard setup. Signed in as owner, Home on "Shop 1" with numbers loaded.

1. Turn on airplane mode.
2. Pull down on Home to refresh.
3. Turn airplane mode off, wait for Wi-Fi, and pull down again.

**Expected:** Step 2: the refresh spinner stops. A red line "Could not refresh. These numbers may be old." appears at the top, and the previous numbers (₹48,250 and so on) stay visible, not blanked. Step 3: the warning goes away and the numbers are current.

**Automated:** manual

### GEN-33 A screen that cannot load offline says so and recovers with Try again
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Standard setup. Owner just signed in (so Imran Shaikh's screen and the Shop 2 stock list have not been opened yet), "Shop 1" chosen, online.

1. Open the Customers tab (the list loads), then turn on airplane mode.
2. Tap "Imran Shaikh".
3. Tap "Try again" while still offline.
4. Turn airplane mode off, wait for Wi-Fi, tap "Try again".
5. Turn airplane mode on again. On Home, choose "Shop 2" in the shop sheet and open the Stock tab.
6. Turn airplane mode off and tap "Try again".

**Expected:** Step 2: the screen shows title "Customers" with "Back", and in the body "No internet connection", "Check the Wi-Fi or mobile data, then try again." and "Try again". There is never a blank screen or an endless spinner. Step 3: the same message stays. Step 4: Imran Shaikh's screen loads with ₹4,100 pending. Step 5: Stock shows the same no-internet message and "Try again" instead of a list. Step 6: the Shop 2 list loads ("121 pieces"). Choose "Shop 1" again to finish.

**Automated:** manual

### GEN-34 A server problem (not internet) shows the could-not-load message (builder only)
**Who:** owner · **Priority:** P3 · **Kind:** negative  
**Before you start:** Builder's laptop and phone. Local database running. Owner signed in on the phone, online.

1. On the laptop run: docker stop supabase_db_mobile-shop
2. On the phone, open the Customers tab and tap a customer not opened yet in this session (for example "Rekha Pawar"). Wait about 5 seconds.
3. On the laptop run: docker start supabase_db_mobile-shop and wait until the database is up again.
4. On the phone, tap "Try again".

**Expected:** Step 2: "This could not be loaded" with "Try again. If it keeps happening, tell the shop owner." and a "Try again" button, not the no-internet message. Step 4: the screen loads, with Rekha Pawar owing ₹4,500.

**Automated:** manual

### GEN-35 Saving without internet says it is safe to tap save again
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Standard setup. Signed in as owner.

1. Tap the shop name on Home, then "Business & shops".
2. Turn on airplane mode.
3. Tap "Save business" without changing anything.
4. Turn airplane mode off, wait for Wi-Fi, and tap "Save business" again.

**Expected:** Step 3: red "No internet connection. Tap save again. It will not be saved twice." Step 4: the blue note "Saved". Business name is still Demo Mobiles and GSTIN 27AAAAA0000A1Z5.

**Automated:** manual

### GEN-36 Numbers refresh by themselves when the app comes back on screen
**Who:** both · **Priority:** P3 · **Kind:** data  
**Before you start:** Standard setup on two phones (demo shop loaded today, nothing sold since). Phone A signed in as owner on Home "Shop 1". Phone B signed in as staff.

1. Phone A: note "Sold today" ₹48,250 and Cash ₹18,400. Press the phone's Home button.
2. Phone B: make and save a cash bill for one "USB-C cable 1 m" (₹299) with no customer number.
3. Wait at least 30 seconds, then bring the app back on Phone A. Do not pull down.

**Expected:** Within a moment Phone A shows "Sold today" ₹48,549 and Cash ₹18,699 without a manual refresh. "Running low" stays "6 items".

**Automated:** manual

### GEN-37 Switching language on Sign in, including messages already on screen
**Who:** both · **Priority:** P2 · **Kind:** localization  
**Before you start:** Standard setup. Signed out, English.

1. Tap "Sign in" with both fields empty (English errors appear).
2. Tap "EN / मराठी".
3. Enter 9000000001 and the demo password with one extra letter at the end, tap the sign-in button.
4. Tap "EN / मराठी" again.

**Expected:** Step 2: the screen changes at once. Title and button read "साइन इन करा", the labels "मोबाइल नंबर" and "पासवर्ड", the button "दाखवा". The errors already showing become "10 अंकी मोबाइल नंबर टाका" and "पासवर्ड टाका". The note becomes "पासवर्ड विसरलात? दुकान मालकांना नवीन पासवर्ड सेट करायला सांगा." In the switch, "मराठी" is dark and "EN" is grey. Step 3: "साइन इन होत आहे" while busy, then "मोबाइल नंबर किंवा पासवर्ड बरोबर नाही". Step 4: everything is in English again, with "EN" dark.

**Automated:** manual (a missing Marathi line fails the type check of packages/shared/src/text.ts)

### GEN-38 Switching language on Home changes the whole app and is remembered
**Who:** owner · **Priority:** P2 · **Kind:** localization  
**Before you start:** Standard setup (demo shop loaded today). Signed in as owner on Home "Shop 1", English.

1. Tap "EN / मराठी" in the Home header.
2. Read Home and the tab bar.
3. Tap "Shop 1" in the header and read the sheet, then close it.
4. Open the Stock tab.
5. Force-close the app and open it again.
6. Sign out.
7. Switch back to English at the end.

**Expected:** Step 2: tabs "होम", "स्टॉक", "ग्राहक", "पैसे". Home: "आजची विक्री" and "बिले पहा"; legend "रोख", "UPI आणि कार्ड", "उधार"; "ग्राहकांकडून येणे" with "14 ग्राहक", "विक्रेत्यांना देणे" with "3 विक्रेते", "स्टॉक कमी आहे" with "6 वस्तू"; buttons "स्टॉक जोडा" and "नवीन बिल". Amounts and names stay as they are (₹48,250, "Shop 1"). Step 3: "दुकान आणि लॉगिन", "Demo Owner, मालक", "Shop 1", "Shop 2", "सर्व दुकाने", "व्यवसाय आणि दुकाने", "साइन आउट करा", "बंद करा". Step 4: title "स्टॉक" with "98 नग". Step 5: still Marathi. Step 6: the Sign in screen is in Marathi ("साइन इन करा"). No English words are left on these screens apart from data and brand terms such as UPI and EN.

**Automated:** manual (a missing Marathi line fails the type check of packages/shared/src/text.ts)

### GEN-39 Error and offline messages in Marathi
**Who:** owner · **Priority:** P3 · **Kind:** localization  
**Before you start:** Standard setup. Signed in as owner, app in Marathi, Home loaded.

1. Turn on airplane mode and pull down on Home.
2. Open the ग्राहक (Customers) tab and tap a customer not opened yet in this session.
3. Open the shop sheet > "व्यवसाय आणि दुकाने" and tap the save button for the business.
4. Turn airplane mode off.

**Expected:** Step 1: "रिफ्रेश झाले नाही. हे आकडे जुने असू शकतात." Step 2: "इंटरनेट कनेक्शन नाही", "Wi-Fi किंवा मोबाइल डेटा तपासा आणि पुन्हा प्रयत्न करा." and the button "पुन्हा प्रयत्न करा". Step 3: "इंटरनेट कनेक्शन नाही. पुन्हा सेव्ह करा. ते दोनदा सेव्ह होणार नाही." None of these messages is in English.

**Automated:** manual

### GEN-40 Dark mode follows the phone and stays readable
**Who:** both · **Priority:** P2 · **Kind:** ui  
**Before you start:** Standard setup. Signed in as owner on Home.

1. With the app open, turn on Dark theme in the phone's Settings > Display.
2. Check Home (including the sales bar), the tab bar, the shop sheet, the Customers tab, New bill, and the Sign in screen after signing out (tap "Sign in" with empty fields to show the errors).
3. Turn Dark theme off with the app open.

**Expected:** The app changes at once, without a restart. Dark navy background with light text and no leftover white panels. Grey hint text is readable. Amounts owed and error messages are light red and readable. The selected shop in the sheet is light blue with a check mark. The "New bill" and "Sign in" buttons stay orange with dark text. Field borders and dividers are visible. The status bar icons are light. The tab bar is dark and the selected tab is light blue. Step 3: back to a white background with dark text.

**Automated:** manual

### GEN-41 Larger text and display size do not hide or cut off anything
**Who:** both · **Priority:** P2 · **Kind:** accessibility  
**Before you start:** Standard setup. In the phone's Settings > Display, set Font size and Display size to the largest.

1. Signed out: open Sign in and tap "Mobile number" so the keyboard opens.
2. Sign in as owner. Check Home, the shop sheet, the Customers tab, and New bill with one item added ("Add by name" > "Earphones").
3. Switch to Marathi ("EN / मराठी") and look at Home and the shop sheet again.
4. Put the sizes back to normal.

**Expected:** All text gets bigger. Nothing overlaps and no words are cut off mid-word. Sign in scrolls, so the "Sign in" button can be reached with the keyboard open, and "+91" and "Show" stay visible. Home: the shop name stays on one line (ending in … if it does not fit) with the arrow still visible. The "Sold today" amount stays on one line by shrinking to fit. "Add stock" and "New bill" are fully visible and their labels wrap instead of being cut. The sheet scrolls down to "Close". On full-screen tasks the title stays on one line and "Close" is always visible. Tab labels stay readable. Marathi is just as readable.

**Automated:** manual

### GEN-42 Nothing sits under the camera cut-out or the system bars; the app stays upright
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Standard setup on a phone with a punch-hole or notch camera. Test with gesture navigation, then with 3-button navigation. Also on an iPhone if one is available.

1. Check Sign in, Home, the shop sheet, New bill and the Customers tab.
2. Turn the phone sideways on Home and on New bill.

**Expected:** Nothing is hidden under the status bar or the camera hole, and the shop name and "EN / मराठी" can be tapped fully. Bottom buttons ("New bill", "Save bill", "Close" in the sheet) sit above the gesture bar or navigation buttons, and the tab bar is not covered. Step 2: the app stays in portrait.

**Automated:** manual

### GEN-43 Android Back on tabs, opened screens and the shop sheet
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Standard setup. Signed in as owner on Home.

1. Open the Stock tab, press Back.
2. Open the Customers tab, tap "Sunita Jadhav", press Back, press Back again.
3. On Home tap "See bills", press Back.
4. Tap the shop name to open the sheet, press Back.
5. On Home, press Back.
6. Open the app again from Recent apps or the launcher.
7. Repeat steps 1 to 4 using the swipe-from-edge back gesture.

**Expected:** Step 1: returns to the Home tab. Step 2: first to the Customers list, then to the Home tab. Step 3: back to Home. Step 4: the sheet closes and the shop is unchanged. Step 5: the app goes to the background. Step 6: Home again, still signed in, same shop. The gesture behaves like the button. No blank screens anywhere.

**Automated:** manual

### GEN-44 Leaving New bill or Add stock with unsaved entries asks first
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Standard setup. Signed in as owner on Home "Shop 1". Allow the camera if asked.

1. Tap "New bill", then "Add by name". On "Add item", type Earphones in "Or type a name or code" and tap the row "Earphones" (₹449, "4 in stock").
2. Press Android Back.
3. Tap "Stay".
4. Press Back again and tap "Leave". Then tap "See bills".
5. Tap "New bill" and, with nothing added, press Back.
6. Tap "Add stock", type V-99 in "Bill number", tap "Close", tap "Stay", then press Back and tap "Leave".
7. Switch to Marathi and repeat steps 1 and 2.

**Expected:** Step 1: "Earphones × 1" ₹449 is on the bill. Step 2: a box "Leave without saving?" / "What you entered here will be lost." with "Stay" and "Leave". Step 3: still on New bill and the Earphones line is still there. Step 4: back on Home, and the bills list has no new bill. Step 5: closes straight away with no question. Step 6: the same box appears for "Close" and for Back; after "Leave" nothing is saved. Step 7: "सेव्ह न करता बाहेर पडायचे?" / "इथे भरलेली माहिती जाईल." with "थांबा" and "बाहेर पडा".

**Automated:** manual

### GEN-45 Screen reader labels and tap target sizes on Sign in, the Home header and the shop sheet
**Who:** both · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** Standard setup. TalkBack turned on.

1. Signed out: swipe through the Sign in screen, then tap "Sign in" with empty fields and swipe to the fields again.
2. Sign in as owner. Swipe through the Home header and, while Home is loading, the spinner.
3. Open the shop sheet and swipe through it.
4. Switch to Marathi and swipe to the language button.

**Expected:** Step 1: the language button is read as "Change language", button. The fields are read by their labels "Mobile number" and "Password", and their error text is read as a hint. "Show" is a button. Step 2: the shop name is read as "Shop 1", button, with the hint "Change shop, or sign out"; the spinner is read as "Loading". Step 3: the title is read as a heading, and the shop rows as radio buttons, checked or not checked. Step 4: "भाषा बदला". All these controls are at least 48 dp and easy to hit with a thumb.

**Automated:** manual

### GEN-X01 End to end: one sale shows on every screen, and cancelling it puts every screen back
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Two phones with internet. Staff 9000000002 signed in (Shop 1). Owner 9000000001 signed in with Shop 1 in view. Before starting, write down: Home (Sold today, Cash, Pending, Customers owe you), Money > Today (Sold, Cash in), Ganesh Patil's balance, and the Shop 1 stock of Phone A15 and Phone stand. On a freshly loaded demo shop these are ₹48,250 / ₹18,400 / ₹8,000 / ₹62,300, Phone A15 3, Phone stand 20.

1. Staff: Home > New bill. Tap Add by name, type 350000000001002 and tap the Phone A15 row.
2. Tap Add by name again, type phone stand and tap Phone stand. Tap the 'Phone stand' line, set How many? to 2 and tap Save changes.
3. Leave Type of bill on Simple bill. In Customer mobile, type Ganesh Patil's demo number (from supabase/seed.sql). In Cash, type 20000.
4. Tap Save, WhatsApp. When WhatsApp opens, go back without sending.
5. Without pulling to refresh, check on the staff phone: Home, See bills, Stock (Phone A15 and Phone stand), Customers > Ganesh Patil, and Money > Today.
6. Owner phone: bring the app to the front and check the same screens.
7. Owner: Home > See bills > tap the new bill > Cancel this bill > Cancel bill.
8. Check every screen again on both phones. On the staff phone, pull down to refresh or bring the app back to the front.

**Expected:** Before saving: the footer shows Includes GST ₹7,558.16 and ₹49,548. Under the customer box it shows 'Ganesh Patil' and 'Already owes ₹8,000', with Pending ₹29,548. After saving, Bill saved shows the next invoice number (S1/26-27/0002 on a fresh demo shop) with 'Phone A15, 6 GB, 128 GB, blue × 1' ₹48,250 and IMEI 350000000001002, 'Phone stand × 2' ₹1,298, Total ₹49,548 and Pending ₹29,548. Home: Sold today +₹49,548, Cash +₹20,000, Pending +₹29,548, Customers owe you +₹29,548, and the customer count does not change. Bills: the new bill is on top with Ganesh Patil and ₹49,548. Stock: Phone A15 goes from 3 to 2 and IMEI 350000000001002 leaves 'IMEIs in stock'. Phone stand goes from 20 to 18. Both show a 'Sale' movement. Ganesh Patil goes from ₹8,000 to ₹37,548, with the bill at the top of History. Money > Today: Sold +₹49,548, Cash in +₹20,000. After cancelling: the bill shows 'Cancelled', keeps its number, and no longer shows Cancel this bill or Send on WhatsApp. Every number returns to its starting value: Ganesh ₹8,000, Phone A15 3 with the IMEI back, Phone stand 20, Customers owe you and Money Cash in as before. Stock movements show 'Bill cancelled' +1 and +2. Ganesh's History still lists the bill, marked Cancelled. The staff phone never shows a cost or profit.

**Automated:** supabase/tests/sales.test.sql

### GEN-X02 End to end: staff add stock without cost, the owner enters the cost, the vendor is owed, the owner pays, and every screen agrees
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Two phones with internet. Staff 9000000002 (Shop 1). Owner 9000000001 with Shop 1 in view. Write down: owner Home 'You owe vendors' (demo ₹1,18,202, 3 vendors) and 'Running low' (demo 6 items); Money > Today 'Paid to vendors'; Demo Vendor 2's balance (demo ₹31,202); Earphones in Shop 1 (demo 4 in stock, Last cost ₹225).

1. Staff: Home > Add stock. Keep From a vendor. Tap Vendor and choose Demo Vendor 2. Bill number: T-101. Leave Bill date as today.
2. Tap Scan first item, type earphones in 'Or type a name or code' and tap Earphones. Set How many? to 5 and tap Add to list. Tap Save stock.
3. Read the Stock saved screen, then tap Done. Check staff Home, Money and Stock > Earphones.
4. Owner: on Home, tap 'Cost not entered', then tap Demo Vendor 2. Keep GST bill. In 'Cost of one piece, before GST', type 200. In Paid now, type 500 and keep Cash. Tap Save cost.
5. Owner: check Home, Money > Today, Demo Vendor 2 (balance and History) and Stock > Earphones.
6. Owner: Demo Vendor 2 > Pay vendor. Type 680 in Amount paid (do not use the Full amount button). Choose UPI. Tap Save payment.
7. Check owner Home, Money and Demo Vendor 2 again. Staff: check Home, Money and Stock > Earphones.

**Expected:** Staff: no cost box, no GST bill / Without GST switch and no Payment part. The item row reads '5 pieces, 5 labels to print'. Stock saved shows '5 pieces', '5 labels to print. Make them now, or later from the item in Stock.' and 'The owner fills in the cost later.' Staff Stock: Earphones goes from 4 to 9 straight away, is no longer marked running low, and shows no Last cost. Owner Home shows 'Cost not entered', '1 bill', 'Tap to fill it in'. The cost screen is titled Demo Vendor 2 with subtitle 'T-101, <today>' and shows Earphones, 5 pieces. After typing 200 it shows 'Total with GST ₹180' and ₹1,180. After typing 500 in Paid now it shows 'Left to pay ₹680'. After Save cost: the Cost not entered row disappears. You owe vendors rises by ₹680 (₹1,18,882 on a fresh demo). Money > Today: Paid to vendors +₹500. Demo Vendor 2 shows ₹31,882 with bill T-101 in History. Earphones shows Last cost ₹200 (was ₹225). Running low shows one item fewer. After paying ₹680 by UPI: Demo Vendor 2 is back to ₹31,202, with 'Payment, UPI' − ₹680 in History. You owe vendors is back to its starting value. Paid to vendors is up ₹1,180 in total. Staff Home never shows You owe vendors or Cost not entered, and staff Money never shows Paid to vendors.

**Automated:** supabase/tests/add_stock.test.sql

### GEN-X03 Before the trial: every automated test passes (builder only)
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Builder's laptop with Docker running and npm run db:start done. Never run npm run db:reset on a database that holds trial data: it reloads the demo shop and wipes everything else.

1. From the project folder, run npm test.
2. Run npm run db:test.
3. Open the app on the demo shop and check that the Home numbers are the same as before the tests.

**Expected:** npm test passes all 21 shared tests with 0 failures. These cover rupee formatting, mobile numbers, the IMEI check digit, GSTIN, Code 128, labels, dates, vendor bill totals, bill totals, returns (GST given back, the udhaar first, who may return, when a bill can be cancelled) and the WhatsApp texts. npm run db:test passes all 11 files (304 tests) with 0 failures: access_and_home, add_stock, bill_photos, customer_report, customers, money, returns, sales, settings, stock and vendors. The tests roll back, so the demo shop's data is unchanged.

**Automated:** packages/shared/src/shared.test.ts; supabase/tests/*.test.sql

### GEN-X04 A login switched off while a bill is open gets 'This login is not allowed to do that', and nothing is saved (builder only)
**Who:** staff · **Priority:** P2 · **Kind:** security  
**Before you start:** Local demo database only. The builder has Supabase Studio open on the local database. Staff 9000000002 is signed in on Shop 1.

1. Staff: Home > New bill > Add by name > type back cover > tap Back cover A15. Tap Rest next to Cash.
2. Builder: in Studio, open the staff table and set active = false for Demo Staff.
3. Staff: tap Save bill. Then tap Save bill once more.
4. Builder: check the sales table and Back cover A15's Shop 1 stock.
5. Staff: tap Close, then Leave. Send the app to the background and bring it back, or restart it.
6. Builder: set active = true again. Staff: restart the app.

**Expected:** Each tap on Save bill shows 'This login is not allowed to do that' in red above the button (Marathi: 'या लॉगिनला हे करता येत नाही'). The bill stays open, no new row appears in sales, and Back cover A15 stock is unchanged (3 in Shop 1 on a fresh demo). After coming back, Home shows 'This login is not linked to a shop. Ask the shop owner to add you.' with a Sign out button. Once the login is switched back on, Home shows Shop 1 again.

**Automated:** supabase/tests/access_and_home.test.sql

## HMV Home, Money, vendors and Pay vendor

### HMV-01 Home shows today's totals, dues and low stock for Shop 1 (owner)
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today (the builder ran npm run db:reset). App in English, light mode, signed out. If 'All shops' was picked on this phone before, pick Shop 1 first.

1. On Sign in, enter Mobile number 9000000001 and Password demo-shop-1, then tap Sign in.
2. Read the Home header and the 'Sold today' block.
3. Read the rows under the coloured bar.
4. Look at the bottom of the screen.

**Expected:** Header shows 'Shop 1' with a down arrow (the first shop by name is the default), and 'EN / मराठी' on the right. 'Sold today' has a 'See bills' link next to it. The big amount is ₹48,250: the tax-inclusive total of bill S1/26-27/0001, not its pre-GST value of ₹40,889.84. Below it is a three-colour bar with the legend Cash ₹18,400, UPI and card ₹21,850, Pending ₹8,000, which add up to ₹48,250. Rows: 'Customers owe you' / '14 customers' / ₹62,300; 'You owe vendors' / '3 vendors' / ₹1,18,202; 'Running low' / 'At or below the limit you set' / '6 items'. There is no 'Cost not entered' row. At the bottom are an outline 'Add stock' button and an orange 'New bill' button, above the tabs Home, Stock, Customers, Money. (The approved picture says '3 bills' under 'You owe vendors'. The app counts vendors.)

**Automated:** supabase/tests/access_and_home.test.sql

### HMV-02 Staff Home hides vendor money and Cost not entered; shop sheet offers only Shop 1
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Demo data loaded fresh today. Signed out.

1. Sign in with 9000000002 and demo-shop-1.
2. Read every row on Home.
3. Tap the shop name 'Shop 1' in the header.
4. Tap 'Close'.

**Expected:** Header shows 'Shop 1'. 'Sold today' is ₹48,250, with Cash ₹18,400, UPI and card ₹21,850 and Pending ₹8,000. 'Customers owe you' is ₹62,300 / '14 customers'. 'Running low' is '6 items'. There is no 'You owe vendors' row, no 'Cost not entered' row, and no purchase cost or profit anywhere. The sheet 'Shop and login' shows 'Demo Staff, Staff' and only 'Shop 1', with a tick. There is no 'All shops' and no 'Business & shops'; the only buttons are 'Sign out' and 'Close'. 'Close' returns to Home.

**Automated:** supabase/tests/access_and_home.test.sql

### HMV-03 Owner switches Home between Shop 1, Shop 2 and All shops
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data loaded fresh today. Owner 9000000001 signed in, Home showing Shop 1.

1. Tap 'Shop 1' in the header.
2. Tap 'Shop 2'.
3. Tap 'Shop 2' in the header, then tap 'All shops'.
4. Force-close the app and open it again.

**Expected:** Step 1: the sheet 'Shop and login' shows 'Demo Owner, Owner', then 'Shop 1' (ticked), 'Shop 2' and 'All shops', with the buttons 'Business & shops', 'Staff', 'Sign out' and 'Close'. Step 2: the sheet closes and the header shows 'Shop 2'. Sold today is ₹0 with 'No bills yet today' and no bar. 'Customers owe you' is ₹1,500 / '1 customer'. 'You owe vendors' is ₹0 / '0 vendors'. 'Running low' is '0 items'. Step 3: the header shows 'All shops'. Sold today is ₹48,250 (Cash ₹18,400, UPI and card ₹21,850, Pending ₹8,000). 'Customers owe you' is ₹63,800 / '14 customers': Santosh Mane owes both shops but is counted once. 'You owe vendors' is ₹1,18,202 / '3 vendors'. 'Running low' is '6 items'. Step 4: the app opens on 'All shops' again, because the choice is remembered.

**Automated:** supabase/tests/access_and_home.test.sql

### HMV-04 A new paid bill raises Home and Money by exactly the bill total
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data loaded fresh today. Staff 9000000002 signed in on one phone. Owner 9000000001 signed in on another phone (or later on the same one) with 'All shops' picked.

1. Staff: on Home, tap 'New bill'.
2. Tap 'Add by name', type 'USB-C' and pick 'USB-C cable 1 m' (₹299). Add 'Earphones' (₹449) the same way.
3. Leave 'Simple bill'. Enter Cash 500 and UPI 248 (or tap 'Rest' by UPI). Tap 'Save bill', then 'Close' on 'Bill saved'.
4. Staff: read Home, then open the Money tab with 'Today' selected.
5. Owner: pull down on Home to refresh, then open Money ('Today'). Then switch Home to 'Shop 2'.

**Expected:** The bill total is ₹748 (prices include GST). Staff Home: Sold today ₹48,998; Cash ₹18,900; UPI and card ₹22,098; Pending stays ₹8,000. Staff Money: 'Sold' ₹48,998 / '2 bills'; 'Cash in' ₹18,900; 'UPI and card in' ₹22,098. The owner in All shops sees the same figures, plus 'Paid to vendors' ₹0 on Money. Shop 2 Home still shows ₹0 / 'No bills yet today'. Every figure moves by exactly ₹748, with no paise difference.

**Automated:** supabase/tests/sales.test.sql; supabase/tests/access_and_home.test.sql; supabase/tests/money.test.sql

### HMV-05 A cancelled bill drops out of Home and Money totals and its due is reversed
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data loaded fresh today. Owner signed in, Home showing Shop 1.

1. On Home, tap 'See bills'.
2. Tap 'Ganesh Patil' (S1/26-27/0001, ₹48,250).
3. Tap 'Cancel this bill'. In 'Cancel this bill?', tap 'Cancel bill'.
4. Tap 'Back' until you are on Home again.
5. Open Money with 'Today' selected.
6. Sign in as staff 9000000002 on another phone and pull down on Home.

**Expected:** The bill stays in the 'Bills' list, marked 'Cancelled' in red; it is never deleted. Home: Sold today ₹0, 'No bills yet today', no bar. 'Customers owe you' drops to ₹54,300 / '13 customers' (Ganesh Patil's ₹8,000 is reversed). Money Today: 'Sold' ₹0 / '0 bills'; 'Cash in' ₹0; 'UPI and card in' ₹0, because the ₹18,400 cash and ₹21,850 UPI are marked as returned today. Staff see the same Shop 1 figures.

**Automated:** supabase/tests/sales.test.sql; supabase/tests/access_and_home.test.sql

### HMV-06 Collecting udhaar lowers Customers owe you and raises Money Cash in, but not Home Pending
**Who:** staff · **Priority:** P2 · **Kind:** data  
**Before you start:** Demo data loaded fresh today. Staff 9000000002 signed in.

1. Open the Customers tab and tap 'Sunita Jadhav' (owes ₹12,500).
2. Tap 'Take payment'. Enter Amount received 2000, choose How: 'Cash', tap 'Save payment'.
3. Open the Home tab.
4. Open the Money tab with 'Today' selected.

**Expected:** Home: Sold today stays ₹48,250, with Cash ₹18,400 and Pending ₹8,000. These show how today's bills were paid at the counter, not later collections. 'Customers owe you' drops to ₹60,300 and still says '14 customers'. Money Today: 'Sold' ₹48,250 / '1 bill'; 'Cash in' ₹20,400 (₹18,400 + ₹2,000); 'UPI and card in' ₹21,850.

**Automated:** supabase/tests/customers.test.sql; supabase/tests/money.test.sql

### HMV-07 Cost not entered row: owner only, counted per shop in view, opens the waiting list
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Staff 9000000002 on one phone, owner 9000000001 on another, Home showing Shop 1.

1. Staff: on Home, tap 'Add stock', then 'From a vendor'. Tap 'Choose vendor' and pick 'Demo Vendor 3'. Enter Bill number T-1. Tap 'Scan first item', type 'Earphones' in 'Or type a name or code', pick it, set 'How many?' to 2 and tap 'Add to list'. Tap 'Save stock', then 'Done'.
2. Staff: read Home.
3. Owner: pull down on Home.
4. Owner: switch the shop to 'Shop 2', then to 'All shops'.
5. Owner (All shops): tap the 'Cost not entered' row.
6. Staff: Add stock → 'Already in shop' → 1 × 'OTG adapter' → 'Save stock'. Owner: go back to Home and pull down.

**Expected:** Step 1: staff see 'The owner fills in the cost later.' and no cost field. Step 2: staff Home has no 'Cost not entered' row and no vendor amounts. 'Running low' now says '5 items' (Earphones went from 4 to 6). Step 3: the owner sees a row 'Cost not entered' / 'Tap to fill it in' / '1 bill' with a chevron. 'You owe vendors' is still ₹1,18,202, because a bill without a cost adds nothing. Step 4: in Shop 2 the row is hidden; in All shops it shows again with '1 bill'. Step 5: the 'Cost not entered' screen lists 'Demo Vendor 3' / 'T-1, <today's date>, Shop 1' / '2 pieces'. Step 6: the row says '2 bills', and the list also has an 'Already in shop' entry.

**Automated:** supabase/tests/add_stock.test.sql; supabase/tests/access_and_home.test.sql

### HMV-08 After the owner enters the cost, Home, vendor balance and history update
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Step 1 of HMV-07 done: T-1 from Demo Vendor 3 is the only bill waiting. Owner signed in, Home showing Shop 1.

1. On Home, tap 'Cost not entered', then 'Demo Vendor 3'.
2. Choose 'Without GST'. Enter 'Cost of one piece' 300 for Earphones. Leave 'Paid now' empty ('Left to pay' shows ₹600). Tap 'Save cost'.
3. Go back to Home.
4. Open Money and tap 'Demo Vendor 3'.

**Expected:** Home: the 'Cost not entered' row is gone. 'You owe vendors' is ₹1,18,802 / '3 vendors'. In the Money list, Demo Vendor 3 shows ₹15,600 in red. The vendor screen shows ₹15,600. Under 'History' the top row is 'T-1' / '<today's date>, Earphones' / ₹600, then 'V-3' / ₹15,000.

**Automated:** supabase/tests/add_stock.test.sql; supabase/tests/vendors.test.sql

### HMV-09 Running low counts items at or below their limit and follows stock changes
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner and staff signed in on separate phones.

1. Owner (Shop 1): note 'Running low' on Home. Open the Stock tab and choose 'Low stock first'.
2. Staff: Add stock → 'Already in shop' → 10 × 'Fast charger 25 W' → 'Save stock'.
3. Owner: pull down on Home in Shop 1, then in Shop 2, then in All shops.

**Expected:** Step 1: 'Running low' says '6 items'. They are Fast charger 25 W (0), USB-C cable 1 m (1), Tempered glass A15 (2), Back cover A15 (3), Earphones (4) and Neckband (5): exactly at the limit of 5 still counts. Phone A15 has no limit and is never counted. Step 3: Shop 1 shows '5 items', All shops '5 items', Shop 2 '0 items'.

**Automated:** supabase/tests/access_and_home.test.sql

### HMV-10 Home quick entries open the right screens; other rows are not buttons
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Staff 9000000002 signed in on Home.

1. Tap 'See bills', then 'Back'.
2. Tap 'New bill'. Without adding anything, tap 'Close'.
3. Tap 'Add stock'. Without entering anything, tap 'Close'.
4. Tap the rows 'Customers owe you' and 'Running low'.

**Expected:** 'Bills' lists 'Ganesh Patil' / 'S1/26-27/0001, <today's date>' / ₹48,250, and 'Back' returns to Home. New bill and Add stock each open full screen and close straight back to Home, with no 'Leave without saving?' question because nothing was entered. The summary rows show no chevron and nothing opens; only 'Cost not entered' (owner) is tappable.

**Automated:** manual

### HMV-11 Today and This month follow the Indian calendar day and month
**Who:** both · **Priority:** P2 · **Kind:** data  
**Before you start:** Demo data was loaded on an earlier day of the current month (not today), and no bills, payments or vendor payments have been made today. Owner signed in, Shop 1.

1. Read Home.
2. Open Money. Read the figures with 'Today' selected.
3. Tap 'This month'.
4. Sign in as staff 9000000002 and repeat steps 2 and 3.

**Expected:** Home: Sold today ₹0 with 'No bills yet today'; 'Customers owe you' still ₹62,300 / '14 customers'. Money 'Today': 'Sold' ₹0 / '0 bills', 'Cash in' ₹0, 'UPI and card in' ₹0, 'Paid to vendors' ₹0. 'This month': 'Sold' ₹48,250 / '1 bill', 'Cash in' ₹18,400, 'UPI and card in' ₹21,850. Staff see the same, without 'Paid to vendors'. (If the data was loaded in an earlier month, 'This month' is also ₹0.)

**Automated:** supabase/tests/money.test.sql

### HMV-12 Home without internet: old numbers are marked as old; a cold start shows No internet connection
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Owner or staff signed in, Home loaded with figures.

1. Turn on airplane mode. Pull down on Home.
2. Turn off airplane mode. Pull down again.
3. Force-close the app, turn on airplane mode and open the app.
4. Turn off airplane mode and tap 'Try again'.

**Expected:** Step 1: the figures stay, and a small red line appears above them: 'Could not refresh. These numbers may be old.' Step 2: the line goes away and the figures refresh. Step 3: in place of the figures, the screen shows 'No internet connection', 'Check the Wi-Fi or mobile data, then try again.' and 'Try again'. There is no shop name and no 'Add stock' / 'New bill' buttons, so nothing can be started without data. (The same message may fill the whole screen if the saved login also needs renewing.) Step 4: Home loads normally. The app never crashes and never shows blank amounts.

**Automated:** manual

### HMV-13 Signing out clears numbers; staff signing in next on the same phone never see owner data
**Who:** both · **Priority:** P1 · **Kind:** security  
**Before you start:** Demo data loaded fresh today. Owner 9000000001 signed in, 'All shops' picked, Money tab opened once.

1. Tap 'All shops' in the Home header, then 'Sign out'.
2. Sign in with 9000000002 / demo-shop-1. Watch Home while it loads, then open Money.
3. Sign out, then sign in again as 9000000001.

**Expected:** After the staff sign-in, the header shows 'Shop 1', not 'All shops'. At no moment, not even briefly while loading, do 'You owe vendors', ₹1,18,202, 'Paid to vendors', 'Vendors you owe' or any vendor names appear. Staff figures are Shop 1 only (Sold today ₹48,250). When the owner signs back in, 'All shops' is picked again.

**Automated:** manual

### HMV-14 Money tab for the owner: cash summary and vendors owed, most first, in red
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner signed in, Home showing Shop 1.

1. Open the Money tab.
2. Read the summary with 'Today' selected.
3. Tap 'This month'.
4. Read the section below the summary.

**Expected:** The header says 'Money', with a 'Today' / 'This month' switch and 'Today' selected. Rows: 'Sold' / '1 bill' / ₹48,250; 'Cash in' ₹18,400; 'UPI and card in' ₹21,850; 'Paid to vendors' ₹0. 'This month' shows the same figures, because the data was loaded this month. Below: the heading 'Vendors you owe', a search box 'Search by name or number', then 'Demo Vendor 1' ₹72,000, 'Demo Vendor 2' ₹31,202 and 'Demo Vendor 3' ₹15,000, with amounts in red and a chevron on each. There is no number line under the names, because none is saved. The three amounts add up to Home's ₹1,18,202.

**Automated:** supabase/tests/money.test.sql; supabase/tests/vendors.test.sql

### HMV-15 Money tab for staff: Shop 1 cash only, no vendor payouts or vendor list
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Demo data loaded fresh today. Staff 9000000002 signed in. Optionally, the owner has already paid Demo Vendor 1 ₹10,000 cash from Shop 1 (HMV-25).

1. Open the Money tab.
2. Tap 'This month'.
3. Pull down to refresh.

**Expected:** Rows: 'Sold' ₹48,250 / '1 bill'; 'Cash in' ₹18,400; 'UPI and card in' ₹21,850. The same appears for 'This month' (Shop 1 only). There is no 'Paid to vendors' row, no 'Vendors you owe' heading, no search box and no vendor names, so staff cannot open a vendor or 'Pay vendor'. A vendor payment by the owner does not change the staff figures.

**Automated:** supabase/tests/money.test.sql; supabase/tests/vendors.test.sql

### HMV-16 Money tab follows the shop picked on Home (Shop 2 and All shops)
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data loaded fresh today. Owner signed in.

1. On Home, tap the shop name and pick 'Shop 2'. Open Money.
2. Go to Home, pick 'All shops' and open Money again.
3. Go to Home, pick 'Shop 1' and open Money.

**Expected:** Shop 2: 'Sold' ₹0 / '0 bills', 'Cash in' ₹0, 'UPI and card in' ₹0, 'Paid to vendors' ₹0. All three vendors are listed by name (Demo Vendor 1, 2, 3) with no amount and nothing in red. All shops and Shop 1: ₹48,250 / '1 bill', ₹18,400, ₹21,850, ₹0, with the vendors at ₹72,000, ₹31,202 and ₹15,000. The Money header does not name the shop, so the tester must check the shop on Home.

**Automated:** supabase/tests/money.test.sql; supabase/tests/vendors.test.sql

### HMV-17 Vendor search by name: case, spaces, no match, clear
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner on Money, Shop 1.

1. In 'Search by name or number', type: vendor 2
2. Replace the text with: DEMO
3. Replace it with ' Vendor 3 ' (with spaces before and after).
4. Replace it with: xyz
5. Replace it with: 12
6. Clear the box. Type 'vendor 1', tap 'Demo Vendor 1', then tap 'Back'.

**Expected:** 'vendor 2' shows only Demo Vendor 2 (₹31,202). 'DEMO' shows all three, because case is ignored. ' Vendor 3 ' shows Demo Vendor 3, because the spaces are trimmed. 'xyz' shows 'No vendor found'. '12' shows 'No vendor found', because a number search needs at least 3 digits. Clearing the box brings back all three in the order ₹72,000, ₹31,202, ₹15,000. After 'Back', the Money tab still has 'vendor 1' in the box and its result.

**Automated:** supabase/tests/vendors.test.sql

### HMV-18 Vendor search by mobile number, shown masked
**Who:** owner · **Priority:** P3 · **Kind:** functional  
**Before you start:** Someone has saved an Add stock bill from a new vendor 'Trial Vendor' (via 'Add new vendor'), entered with its real 10-digit mobile number. Do not write that number in this document. Owner on Money.

1. In the search box, type the first 5 digits of Trial Vendor's number.
2. Type only its last 2 digits.
3. Type its last 4 digits with a space in the middle.
4. Open 'Trial Vendor'.

**Expected:** 5 digits find 'Trial Vendor', and the line under the name shows the number masked: the first 2 digits, then 6 X, then the last 2. Two digits do not match by number ('No vendor found', unless a name contains them). Digits with a space still match, because the space is ignored. On the vendor screen the masked number appears under the title, and 'No mobile number saved' is not shown.

**Automated:** supabase/tests/vendors.test.sql

### HMV-19 Money tab without internet
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Owner on Money with 'Today' loaded. 'This month' has not been opened in this session.

1. Turn on airplane mode. Tap 'This month'.
2. Tap 'Today'.
3. Pull down to refresh.
4. Turn off airplane mode. Tap 'This month', then 'Try again' if it is shown.

**Expected:** Step 1: in place of the figures, the screen shows 'No internet connection', 'Check the Wi-Fi or mobile data, then try again.' and 'Try again'. Step 2: Today's figures show again from memory. Step 3: the figures stay unchanged with no crash. Unlike Home, this tab shows no 'may be old' line. Step 4: the This month figures load.

**Automated:** manual

### HMV-20 Vendor screen: balance, age of oldest due, no number, history, Pay vendor
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner on Money, Shop 1.

1. Tap 'Demo Vendor 1'.
2. Read the whole screen.
3. Press Android back.

**Expected:** The title is 'Demo Vendor 1' with no number under it, and 'Back' is at top right. 'Owed' appears above a big red ₹72,000. If the data was loaded 1 or more days ago it reads 'Owed, oldest 1 day' or 'Owed, oldest N days', counted from when the due was recorded, not from the bill date. Then 'No mobile number saved'. 'History' has one row: 'V-1', the bill date 7 days before the data was loaded (e.g. '24 Dec 2026'), ₹72,000, with a chevron. An orange 'Pay vendor' button sits at the bottom. Android back returns to the Money tab.

**Automated:** supabase/tests/vendors.test.sql

### HMV-21 Tapping a bill in vendor history opens the read-only vendor bill
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner on the Demo Vendor 1 screen, Shop 1.

1. Tap the 'V-1' row under 'History'.
2. Read the screen.
3. Tap 'Back', then open V-1 again and press Android back.

**Expected:** The title is 'Demo Vendor 1' and the subtitle is 'V-1, <bill date>'. The screen shows 'No photo of this bill yet' with the buttons 'Take photo' and 'From gallery', then an 'Items' heading with no lines under it (demo bills were loaded without items), then 'Total' ₹72,000. Nothing can be edited. Both 'Back' and Android back return to the vendor screen. Staff have no way to reach this screen.

**Automated:** supabase/tests/bill_photos.test.sql

### HMV-22 GST vendor bill: tax rounded per line, shown the same on vendor and bill screens
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data loaded fresh today. Owner, Shop 1. Add a bill: Home → 'Add stock' → 'From a vendor' → Demo Vendor 2, Bill number V-2G, 'GST bill', 7 × 'Phone stand' with 'Cost of one piece, before GST' 123.45, 'Paid now' empty → 'Save stock'.

1. Before saving, read the total in part 3 of Add stock.
2. After saving, read Home.
3. Open Money, then 'Demo Vendor 2'.
4. Tap the 'V-2G' row.

**Expected:** Add stock shows 'Total with GST ₹155.55' and ₹1,019.70. The GST is 7 × ₹123.45 × 18% = ₹155.547, rounded once for the line to ₹155.55. Home 'You owe vendors' is ₹1,19,221.70. Demo Vendor 2 shows ₹32,221.70. The top history row is 'V-2G' / '<today's date>, Phone stand' / ₹1,019.70. The bill screen shows the subtitle 'V-2G, <today's date>' and the line 'Phone stand' / '7 × ₹123.45' / ₹864.15, with the footer 'Total with GST ₹155.55' and ₹1,019.70. Every figure agrees to the paisa.

**Automated:** packages/shared/src/shared.test.ts; supabase/tests/add_stock.test.sql

### HMV-23 A vendor viewed from a shop that owes nothing shows Nothing owed and no Pay vendor
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner signed in.

1. On Home, pick 'Shop 2'. Open Money and tap 'Demo Vendor 1'.
2. Tap 'Back'. On Home pick 'All shops', then open Demo Vendor 1 again.

**Expected:** Shop 2: 'Nothing owed' above ₹0 in normal (not red) text, then 'No mobile number saved', and 'History' says 'No bills or payments yet'. There is no 'Pay vendor' button. All shops: ₹72,000 in red, the V-1 row and the 'Pay vendor' button are back.

**Automated:** supabase/tests/vendors.test.sql

### HMV-24 A new vendor whose bill still has no cost shows nothing owed and no history
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Staff: Add stock → 'From a vendor' → 'Choose vendor' → 'Add new vendor'. Vendor name 'Trial Vendor', Mobile number left empty → 'Use this vendor'. Bill number TV-1, 1 × 'Phone stand' → 'Save stock'.

1. Owner (Shop 1): open Money and pull down.
2. Tap 'Trial Vendor'.
3. Go to Home and pull down.

**Expected:** The Money list shows Demo Vendor 1, 2 and 3 with their red amounts first, then 'Trial Vendor' with no amount. The vendor screen shows 'Nothing owed', ₹0, 'No mobile number saved', and 'History' says 'No bills or payments yet'. Bill TV-1 is not listed and there is no 'Pay vendor' button. Home shows 'Cost not entered' / '1 bill', and 'You owe vendors' is still ₹1,18,202.

**Automated:** supabase/tests/vendors.test.sql

### HMV-25 Pay vendor part of the balance in cash: balance, history, Home and Money update
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner, Shop 1, on the Demo Vendor 1 screen (₹72,000).

1. Tap 'Pay vendor'.
2. Check the screen: title, subtitle, field and buttons.
3. Enter Amount paid 10000, leave How: 'Cash', tap 'Save payment'.
4. Read the vendor screen.
5. Go to Home, then open Money ('Today'). Check Shop 2 and All shops as well.

**Expected:** The title is 'Pay vendor' and the subtitle 'To Demo Vendor 1'. The field 'Amount paid' has ₹ in front and the keyboard opens. Below are a 'Full amount (₹72,000)' button and a 'How' choice of 'Cash' (selected), 'UPI' and 'Bank'. After saving, the screen closes back to the vendor. The balance is ₹62,000, and a new top row reads 'Payment, Cash' / '<today's date>' / '− ₹10,000', above V-1. Home Shop 1: 'You owe vendors' ₹1,08,202 / '3 vendors'. Money Today, Shop 1: 'Paid to vendors' ₹10,000, while 'Cash in' stays ₹18,400. All shops also shows ₹10,000; Shop 2 shows ₹0.

**Automated:** supabase/tests/vendors.test.sql; supabase/tests/money.test.sql

### HMV-26 Pay the full amount by bank: vendor shows Nothing owed and drops below owed vendors
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner, Shop 1, on the Demo Vendor 3 screen (₹15,000).

1. Tap 'Pay vendor'.
2. Tap 'Full amount (₹15,000)'.
3. Choose 'Bank' and tap 'Save payment'.
4. Read the vendor screen, then tap 'Back' to Money.
5. Open Home.

**Expected:** 'Full amount' fills Amount paid with 15000. Afterwards the vendor screen shows 'Nothing owed' and ₹0 in normal text, and the 'Pay vendor' button is gone. The history shows 'Payment, Bank' / '− ₹15,000' above 'V-3' ₹15,000. The Money list now reads Demo Vendor 1 ₹72,000, Demo Vendor 2 ₹31,202, then Demo Vendor 3 with no amount. Home: 'You owe vendors' ₹1,03,202 / '2 vendors'. Money 'Paid to vendors' is ₹15,000.

**Automated:** supabase/tests/vendors.test.sql

### HMV-27 Pay vendor refuses empty, zero and malformed amounts
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Demo data loaded fresh today. Owner on Pay vendor for Demo Vendor 1.

1. Leave Amount paid empty and tap 'Save payment'.
2. Enter 0 and tap 'Save payment'.
3. Enter 10.555 and tap 'Save payment'.
4. Enter 1234567890 and tap 'Save payment'.
5. Change the amount to 1,000. Do not save; tap 'Back'.

**Expected:** Steps 1 to 4: 'Enter an amount in rupees' appears in red under 'Amount paid', the box is outlined in red, the screen stays open and nothing is saved. Step 5: once 1,000 is typed the error goes away (commas are accepted). After 'Back', Demo Vendor 1 is still ₹72,000 with no new history row.

**Automated:** packages/shared/src/shared.test.ts

### HMV-28 A payment with paise is stored and shown exactly
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data loaded fresh today. Owner, Shop 1, on Pay vendor for Demo Vendor 1.

1. Enter Amount paid 500.50, choose 'UPI', tap 'Save payment'.
2. Read the vendor screen, Home and Money ('Today').

**Expected:** The vendor balance is ₹71,499.50 and the history row reads 'Payment, UPI' / '− ₹500.50'. Home 'You owe vendors' is ₹1,17,701.50. Money 'Paid to vendors' is ₹500.50. There are no rounding errors such as ₹71,499.49 or ₹500.5.

**Automated:** packages/shared/src/shared.test.ts; supabase/tests/vendors.test.sql

### HMV-29 Double-tapping Save payment records one payment
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner, Shop 1, on Pay vendor for Demo Vendor 2 (₹31,202).

1. Enter 1000 and leave 'Cash'.
2. Tap 'Save payment' two or three times quickly.
3. Read the vendor screen and the Money tab.

**Expected:** While saving, the button shows a spinner, its label changes to 'Pay vendor', and further taps are ignored. The app goes back once and lands on the Demo Vendor 2 screen, not the Money tab. The balance is ₹30,202, with exactly one 'Payment, Cash' / '− ₹1,000' row. Money 'Paid to vendors' is ₹1,000.

**Automated:** supabase/tests/vendors.test.sql

### HMV-30 Saving after a lost connection saves the payment once
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Demo data loaded fresh today. Owner, Shop 1, on Pay vendor for Demo Vendor 2 (₹31,202).

1. Enter 1000 and choose 'UPI'.
2. Turn on airplane mode and tap 'Save payment'.
3. Turn off airplane mode, wait for the connection, and tap 'Save payment' again without changing anything.
4. Read the vendor screen.

**Expected:** Step 2: red text above the button reads 'No internet connection. Tap save again. It will not be saved twice.', the screen stays open and the typed amount is kept. Step 3: the screen closes. The balance is ₹30,202, with exactly one 'Payment, UPI' / '− ₹1,000' row, even if the first try reached the server.

**Automated:** supabase/tests/vendors.test.sql

### HMV-31 Changing the amount after a save whose answer was lost is refused, not saved twice
**Who:** owner · **Priority:** P3 · **Kind:** negative  
**Before you start:** Builder only. Use a very slow network (for example, emulator network speed GPRS), so the save can reach the server while its answer is lost. Owner on Pay vendor for Demo Vendor 2 (₹31,202).

1. Enter 1000 and leave 'Cash'. Tap 'Save payment' and turn on airplane mode straight away.
2. When 'No internet connection. Tap save again. It will not be saved twice.' appears, change the amount to 2000.
3. Turn off airplane mode and tap 'Save payment'.

**Expected:** If the first try had reached the server, red text reads 'This was already saved, without your last change. Close this and check the stock.' Closing shows ₹30,202, with one '− ₹1,000' row and no ₹2,000 payment. If the first try never reached the server, the ₹2,000 payment is simply saved once. Repeat until the first outcome is seen. The message wording mentions stock because it is shared with Add stock.

**Automated:** supabase/tests/vendors.test.sql

### HMV-32 Two separate payments made on purpose are both saved
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner, Shop 1, on the Demo Vendor 1 screen (₹72,000).

1. Tap 'Pay vendor', enter 1000, tap 'Save payment'.
2. Tap 'Pay vendor' again, enter 1000, tap 'Save payment'.

**Expected:** The second Pay vendor opens with an empty amount and 'Cash' selected. Both payments are kept: the balance is ₹70,000, with two 'Payment, Cash' / '− ₹1,000' rows. Neither is dropped as a repeat.

**Automated:** manual

### HMV-33 Paying from All shops credits the shop the vendor is owed most
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data loaded fresh today. Owner adds a bill: Add stock → 'Which shop?' 'Shop 2' → 'From a vendor' → Demo Vendor 3, Bill number V-3B, 'Without GST', 10 × 'Phone stand' with 'Cost of one piece' 2000 (total ₹20,000), 'Paid now' empty → 'Save stock'.

1. On Home pick 'All shops'. Open Money and read the list.
2. Open 'Demo Vendor 3', tap 'Pay vendor', enter 5000, leave 'Cash', tap 'Save payment'.
3. Read the vendor screen in All shops.
4. Switch Home to 'Shop 2' and open Demo Vendor 3. Then do the same in 'Shop 1'.
5. Check Money 'Paid to vendors' in All shops, Shop 2 and Shop 1.

**Expected:** Before paying, the list reads Demo Vendor 1 ₹72,000, Demo Vendor 3 ₹35,000, Demo Vendor 2 ₹31,202. After paying, All shops shows Demo Vendor 3 at ₹30,000, and it moves below Demo Vendor 2. In Shop 2 the vendor shows ₹15,000, with 'Payment, Cash' '− ₹5,000' above V-3B ₹20,000. In Shop 1 it is still ₹15,000 with no payment row. 'Paid to vendors' is ₹5,000 in All shops and Shop 2, and ₹0 in Shop 1. Home All shops 'You owe vendors' goes from ₹1,38,202 to ₹1,33,202.

**Automated:** manual

### HMV-34 Paying more than is owed is accepted and leaves a negative balance (confirm with owner)
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Demo data loaded fresh today. Owner, Shop 1, on Pay vendor for Demo Vendor 3 (₹15,000).

1. Enter 23000 and tap 'Save payment'.
2. Read the vendor screen, the Money list and Home.

**Expected:** Today's app behaviour: the payment saves with no warning. The vendor screen shows 'Nothing owed' and -₹8,000 in normal text, with no 'Pay vendor' button. In the Money list Demo Vendor 3 shows no amount. Home 'You owe vendors' is ₹1,03,202 / '2 vendors': the extra ₹8,000 is not set off against other vendors. Ask the owner to confirm that advance payments to vendors should be allowed. If not, report it as a bug.

**Automated:** manual

### HMV-35 Leaving Pay vendor without saving needs no confirmation and saves nothing
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner on Money with 'Demo' typed in the search box. Open Demo Vendor 1, then tap 'Pay vendor'.

1. Enter 5000 and choose 'Bank'. Tap 'Back'.
2. Tap 'Pay vendor' again, enter 5000, then press Android back.
3. On the vendor screen, press Android back.

**Expected:** Both times the app returns straight to the vendor screen with no 'Leave without saving?' question. Only New bill and Add stock ask that. Demo Vendor 1 is still ₹72,000 with no new row, and Pay vendor reopens with an empty amount and 'Cash' selected. The last back lands on the Money tab with 'Demo' still in the search box.

**Automated:** manual

### HMV-36 Money paid when the bill is added counts in Paid to vendors but has no history row
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Demo data loaded fresh today. Owner, Shop 1: Add stock → 'From a vendor' → Demo Vendor 2, Bill number V-2B, 'Without GST', 4 × 'Car charger' with 'Cost of one piece' 250 (Total ₹1,000). 'Paid now' 400, method 'Cash' ('Left to pay' ₹600) → 'Save stock'.

1. Open Money ('Today') and read 'Paid to vendors' and the list.
2. Open 'Demo Vendor 2' and read the balance and history.
3. Open Home.

**Expected:** 'Paid to vendors' is ₹400. Demo Vendor 2 shows ₹31,802 (₹31,202 + ₹600). The top history row is 'V-2B' / '<today's date>, Car charger' / ₹1,000, which is the bill total. There is no separate 'Payment' row for the ₹400. Home 'You owe vendors' is ₹1,18,802. Note for the builder: MOBILE-DESIGN.md says each bill shows what is still owed on it; the app shows the bill total. Confirm which is wanted.

**Automated:** supabase/tests/add_stock.test.sql

### HMV-37 Home and Money in Marathi
**Who:** both · **Priority:** P2 · **Kind:** localization  
**Before you start:** Demo data loaded fresh today. Owner signed in on Home, Shop 1. A 'Cost not entered' bill exists (HMV-07 step 1).

1. Tap 'EN / मराठी' in the Home header.
2. Read Home and the tab labels.
3. Open Money and type 'xyz' in the search box.
4. Force-close and reopen the app.
5. Sign in as staff 9000000002 and read Home.

**Expected:** The tabs read 'होम', 'स्टॉक', 'ग्राहक', 'पैसे'. Home: 'आजची विक्री' and 'बिले पहा'; legend 'रोख', 'UPI आणि कार्ड', 'उधार'; rows 'ग्राहकांकडून येणे' / '14 ग्राहक', 'विक्रेत्यांना देणे' / '3 विक्रेते', 'स्टॉक कमी आहे' / 'तुम्ही ठरवलेल्या मर्यादेइतका किंवा कमी' / '6 वस्तू', 'खरेदी किंमत बाकी' / 'भरण्यासाठी टॅप करा' / '1 बिल'; buttons 'स्टॉक जोडा' and 'नवीन बिल'. Amounts stay as ₹48,250 etc. 'All shops' reads 'सर्व दुकाने'. Money: 'पैसे', 'आज' / 'या महिन्यात', 'विक्री' / '1 बिल', 'रोख जमा', 'UPI आणि कार्ड जमा', 'विक्रेत्यांना दिले'; heading 'विक्रेत्यांना देणे'; search label 'नाव किंवा नंबरने शोधा'; 'xyz' gives 'विक्रेता सापडला नाही'. Marathi stays after the restart. No English words are left in the app's own text.

**Automated:** manual

### HMV-38 Vendor screen, vendor bill and Pay vendor in Marathi
**Who:** owner · **Priority:** P2 · **Kind:** localization  
**Before you start:** Demo data loaded fresh today. Owner, Shop 1, app switched to मराठी on Home.

1. Open 'पैसे', then 'Demo Vendor 1'.
2. Tap the V-1 row, then tap 'मागे'.
3. Tap 'विक्रेत्याला पैसे द्या'. Tap 'पेमेंट सेव्ह करा' with the amount empty.
4. Enter 1000, choose 'बँक', save.
5. Switch Home to Shop 2 and open Demo Vendor 2.

**Expected:** Vendor screen: 'मागे', 'देणे' (or 'देणे, सर्वात जुनी N दिवस'), 'मोबाइल नंबर नाही', 'इतिहास', a Marathi date such as '24 डिसें 2026', and the button 'विक्रेत्याला पैसे द्या'. Bill screen: 'या बिलाचा फोटो अजून नाही', 'फोटो काढा', 'गॅलरीतून निवडा', 'वस्तू', 'एकूण'. Pay screen: the subtitle 'Demo Vendor 1 ला', 'दिलेली रक्कम', 'पूर्ण रक्कम (₹72,000)', 'कसे', 'रोख' / 'UPI' / 'बँक'. Saving with an empty amount shows 'रक्कम रुपयांमध्ये टाका'. History: 'पेमेंट, बँक' / '− ₹1,000'. Shop 2: 'देणे नाही' and 'अजून बिल किंवा पेमेंट नाही'.

**Automated:** manual

### HMV-39 Dark mode on Home, Money, vendor, vendor bill and Pay vendor
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Demo data loaded fresh today. Turn on Android Settings → Display → Dark theme. Owner signed in.

1. Open Home, Money, Demo Vendor 1, the V-1 bill, and Pay vendor.
2. On Pay vendor, tap 'Save payment' with the amount empty.
3. Turn dark theme off again while the app is open.

**Expected:** Backgrounds are dark navy and text is light and readable everywhere. The status bar icons are light. The sales bar shows three distinct blues and red. Owed amounts (₹72,000, vendor list amounts) and the error 'Enter an amount in rupees' are light red and readable. The selected 'Today' / 'Cash' pill contrasts with its label. There are no white boxes or invisible text. Turning the theme off switches back to light at once.

**Automated:** manual

### HMV-40 Larger text and display size, safe areas and keyboard
**Who:** both · **Priority:** P2 · **Kind:** ui  
**Before you start:** Set Android Settings → Display → Font size and Display size to the largest. Use a phone with a notch or gesture bar if possible. Owner signed in.

1. Read Home in 'All shops' and in Shop 1.
2. Open Money and scroll the vendor list.
3. Open Demo Vendor 1, then 'Pay vendor', and let the keyboard open.
4. Repeat Home and Pay vendor in मराठी.

**Expected:** A long shop name is cut with '…' and does not overlap 'EN / मराठी'. ₹48,250 stays on one line (it shrinks a little). The legend wraps instead of cutting off amounts. Row titles and amounts never overlap, and the screen scrolls. 'Add stock' / 'New bill' and the tabs stay fully visible. With the keyboard open, 'Full amount (₹72,000)' wraps rather than being cut off, and 'Save payment' stays visible above the keyboard. Nothing sits under the status bar, notch or gesture bar. Every button and row is at least a thumb-sized (48 dp) target.

**Automated:** manual

### HMV-41 TalkBack reads Home, Money and Pay vendor sensibly
**Who:** both · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** Turn on TalkBack. Owner signed in, Shop 1.

1. Swipe through Home.
2. Swipe through Money and the vendor list.
3. Open Pay vendor for Demo Vendor 1 and save with an empty amount.

**Expected:** Home: 'Shop 1, button, Change shop, or sign out'; 'Change language, button'; 'See bills, button'. The coloured bar is skipped. Each legend part is read as one item (e.g. 'Cash ₹18,400') and each summary row as one item ('Customers owe you, 14 customers, ₹62,300'). Money: 'Today' / 'This month' are radio buttons with checked state, and vendor rows are buttons. Pay vendor: 'Amount paid' edit box, then 'Cash, radio button, checked'. The error 'Enter an amount in rupees' is announced. A spinner reads 'Loading'.

**Automated:** manual

### HMV-42 The phone's time zone does not change totals or dates
**Who:** both · **Priority:** P3 · **Kind:** data  
**Before you start:** Demo data loaded fresh today. Owner signed in. On the phone, turn off automatic time zone and pick London (GMT).

1. Pull down on Home and read the figures.
2. Open Money 'Today' and 'This month'.
3. Open Demo Vendor 1, pay ₹100 cash and read the new history row's date.

**Expected:** The figures match those with India time: Sold today ₹48,250 and the same Money figures. The day still runs from midnight to midnight India time. V-1 keeps its date, and the new payment shows today's Indian date even when London is still on the previous day.

**Automated:** packages/shared/src/shared.test.ts

### HMV-43 Home and Money refresh with changes made on another phone
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data loaded fresh today. Owner on Home (All shops) on phone B. Staff 9000000002 on phone A.

1. Phone A: make a fully paid ₹299 cash bill for 'USB-C cable 1 m'.
2. Phone B: pull down on Home.
3. Phone A: make another ₹449 cash bill for 'Earphones'.
4. Phone B: switch to another app for more than 30 seconds, then come back to the shop app.
5. Phone B: open Money and pull down.

**Expected:** After the pull-down, Sold today is ₹48,549 with Cash ₹18,699. After returning from the other app, Home updates by itself to ₹48,998 with Cash ₹19,148. Money shows 'Sold' ₹48,998 / '3 bills' and 'Cash in' ₹19,148, and the vendor list refreshes as well.

**Automated:** manual

### HMV-X01 Cancelling a bill from an earlier day lowers today's Cash in on Money but not Home's Sold today (confirm with the owner)
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** A bill in Shop 1 made on an earlier day, paid partly in cash. Example: made on the trial's first day, ₹1,000 cash, the rest pending to a known customer. Owner 9000000001 with Shop 1 in view. Write down Money > Today and This month (Sold, Cash in) and Home (Sold today, Cash, Customers owe you).

1. Owner: Home > See bills > open the earlier day's bill > Cancel this bill > Cancel bill.
2. Open Money. Read Today, then tap This month.
3. Open Home.

**Expected:** Money > Today: Sold is unchanged and Cash in falls by ₹1,000. If nothing else came in today it shows a negative amount, such as -₹1,000. Money > This month: Sold falls by the bill's total. If the bill was made this month, Cash in is unchanged, because the payment and its return cancel out. If the bill was made last month (for example, made on 31 December and cancelled on 1 January), Cash in falls by ₹1,000. Home: Sold today and Cash are unchanged, and Customers owe you falls by the bill's pending amount. Ask the owner whether refunds should show like this.

**Automated:** manual

## NB New bill

### NB-01 Staff golden path: phone and accessories, Cash and UPI, the rest pending to a known customer, WhatsApp opens
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data freshly reset. Signed in as staff 9000000002, password demo-shop-1 (Shop 1). App in English. WhatsApp installed. Have Ganesh Patil's mobile number ready (demo customer, listed in supabase/seed.sql). On Home, “Customers owe you” shows ₹62,300.

1. On Home tap “New bill”.
2. Check the empty screen.
3. Tap “Add by name”, type 350000000001002 in “Or type a name or code”, then tap the row “Phone A15, 6 GB, 128 GB, blue” (IMEI 350000000001002, ₹48,250).
4. Tap “Add by name”, type cover, then tap “Back cover A15” (3 in stock, ₹399).
5. Tap “Add by name”, type glass, then tap “Tempered glass A15” (2 in stock, ₹349).
6. Leave “Simple bill” selected. In “Customer mobile” type Ganesh Patil's number.
7. Type 20,000 in “Cash” and 25,000 in “UPI”. Leave “Card” empty.
8. Tap “Save, WhatsApp”. In WhatsApp read the message but do NOT press send (demo numbers may belong to real people), then go back to the app.
9. Tap “Close”, then check Home, the Customers tab and the Stock tab.

**Expected:** Step 2: title “New bill”, subtitle “Shop 1”, “Close” at top right, camera box with “Scan IMEI, barcode or QR label”, “Nothing on this bill yet”, “Add by name”. After step 5 there are three lines: “Phone A15, 6 GB, 128 GB, blue” with “IMEI 350000000001002” and ₹48,250 (no “× 1”), “Back cover A15 × 1” ₹399 and “Tempered glass A15 × 1” ₹349. The footer shows “Includes GST ₹7,474.26” and ₹48,998. “Simple bill” / “GST invoice”, “Customer mobile”, Cash / UPI / Card boxes (each with “Rest”) and “Pending ₹48,998” appear. Step 6: “Ganesh Patil” and a red “Already owes ₹8,000” appear, and the main button reads “Save, WhatsApp”. Step 7: “Pending” shows ₹3,998 in red. Step 8: the button briefly shows “Saving”. The “Bill saved” screen shows S1/26-27/0002 (the next number this financial year) and “<today>, Shop 1, Ganesh Patil, Simple bill”. It lists the three lines, the phone as “× 1” with IMEI 350000000001002, then “Total” ₹48,998 with “Includes GST ₹7,474.26”, a red “Pending” of ₹3,998, and “Send on WhatsApp”. WhatsApp opened in Ganesh Patil's chat with the bill already typed and not sent. Step 9: Home “Customers owe you” shows ₹66,298. “Sold today” is up by ₹48,998: Cash +₹20,000, UPI and card +₹25,000, Pending +₹3,998. Ganesh Patil owes ₹11,998. Shop 1 stock: Phone A15 goes from 3 to 2, Back cover A15 from 3 to 2, Tempered glass A15 from 2 to 1.

**Automated:** supabase/tests/sales.test.sql; packages/shared/src/shared.test.ts

### NB-02 Walk-in customer paying in full by Card with Rest: no mobile needed, WhatsApp does not open
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1 (Shop 1). Demo data reset.

1. On Home tap “New bill”.
2. Tap “Add by name”, type earphones, tap “Earphones” (₹449). Tap “Add by name”, type car, tap “Car charger” (₹599).
3. Leave “Customer mobile” empty. Tap “Rest” beside “Card”.
4. Tap “Save bill”.
5. Tap “Close”. On Home tap “See bills”, then open the Money tab with “Today” selected.

**Expected:** Step 2: the total is ₹1,048 with “Includes GST ₹159.88”. Step 3: Card shows 1,048 and “Pending” shows ₹0 (not red). The main button reads “Save bill”, not “Save, WhatsApp”. Step 4: “Bill saved” shows “<today>, Shop 1, Walk-in customer, Simple bill”, “Total” ₹1,048, “Includes GST ₹159.88” and no Pending row. WhatsApp does not open. Step 5: the top row of the Bills list is “Walk-in customer” with the new S1 number and ₹1,048. On the Money tab, “UPI and card in” is up by ₹1,048 and “Cash in” is unchanged.

**Automated:** supabase/tests/sales.test.sql

### NB-03 New customer: a mobile number not in the app asks for a name, then creates the customer with the pending amount
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A team member's own 10-digit mobile number that is not yet in Customers and has WhatsApp.

1. Tap “New bill”. Tap “Add by name”, type neckband, tap “Neckband” (₹499).
2. In “Customer mobile” type the team member's number.
3. Type 200 in “Cash”.
4. Leave the name box empty and tap “Save, WhatsApp”.
5. Type Trial Customer in “Customer name (New customer)”.
6. Tap “Save, WhatsApp”. You may send the message in WhatsApp, because it goes to your own team member.
7. Go back to the app, tap “Close” and open the Customers tab.
8. Start a “New bill”, add any item and type the same number.

**Expected:** Step 2: a box labelled “Customer name (New customer)” appears and there is no “Already owes”. Step 3: “Pending” shows ₹299 in red. Step 4: a red “Enter the customer name” appears above the total and nothing is saved. Step 5: the message disappears as soon as a name is typed. Step 6: “Bill saved” shows Trial Customer, total ₹499, “Includes GST ₹76.12” and a red Pending of ₹299. WhatsApp opens on that number with the bill. Step 7: Customers lists Trial Customer with ₹299. Step 8: the bill shows “Trial Customer” and “Already owes ₹299” in place of the name box.

**Automated:** supabase/tests/sales.test.sql

### NB-04 GST invoice to a known customer with GSTIN: CGST = SGST, and the tax breakdown appears in WhatsApp
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data reset. Signed in as staff 9000000002 / demo-shop-1. Have Sunita Jadhav's mobile number ready (demo customer, in supabase/seed.sql).

1. Tap “New bill”. Tap “Add by name”, type 350000000001004 and tap the phone row. Tap “Add by name”, type otg, tap “OTG adapter” (₹699).
2. Tap “GST invoice”.
3. In “Customer mobile” type Sunita Jadhav's number.
4. In “Customer's GSTIN (optional)” type 27abcde1234f1z5 in lower case. In “Address (optional)” type Main Road, Pune.
5. Tap “Rest” beside “UPI”.
6. Tap “Save, WhatsApp”. Read the WhatsApp text without sending it.

**Expected:** Step 2: the boxes “Customer's GSTIN (optional)” and “Address (optional)” appear. The total is ₹48,949 with “Includes GST ₹7,466.78”. Step 3: “Sunita Jadhav” and “Already owes ₹12,500”. Step 4: the GSTIN shows as 27ABCDE1234F1Z5. Step 5: UPI shows 48,949 and Pending is ₹0. Step 6: “Bill saved” shows “…, Sunita Jadhav, GST invoice”, ₹48,949 and no Pending row. The WhatsApp text has these lines in order: “*Demo Mobiles*, Shop 1”, “GSTIN: 27AAAAA0000A1Z5”, “Tax invoice S1/26-27/000N”, the date, “Sunita Jadhav, GSTIN 27ABCDE1234F1Z5”, “Phone A15, 6 GB, 128 GB, blue × 1: ₹48,250”, “IMEI 350000000001004”, “HSN 8517”, “OTG adapter × 1: ₹699”, “HSN 8517”, “Before GST: ₹41,482.22”, “CGST: ₹3,733.39”, “SGST: ₹3,733.39”, “*Total: ₹48,949*”, “Thank you”. There is no “Includes GST” line and no “Pending” line. Sunita Jadhav still owes ₹12,500.

**Automated:** supabase/tests/sales.test.sql; packages/shared/src/shared.test.ts

### NB-05 Scanning either IMEI of a dual-SIM phone adds the handset once
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data reset. Signed in as staff 9000000002 / demo-shop-1. The camera is allowed. Code 128 barcodes of 350000000001006 and 350000000001007 (IMEI 1 and IMEI 2 of the same Shop 1 handset) are shown on a laptop screen or printed.

1. Tap “New bill”.
2. Point the camera at the 350000000001007 barcode.
3. Point the camera at the 350000000001006 barcode.
4. Tap “Rest” beside “Cash”, tap “Save bill” and look at the phone line on “Bill saved”.

**Expected:** Step 2: a short buzz and “Added”. One line appears, “Phone A15, 6 GB, 128 GB, blue” with “IMEI 350000000001007” and ₹48,250. Step 3: a red “Already on this bill: 350000000001006”. There is still one phone line and the total is still ₹48,250. Step 4: the saved bill lists the handset under its first IMEI, “IMEI 350000000001006”.

**Automated:** supabase/tests/sales.test.sql

### NB-06 Scanning an accessory code adds it. Holding the camera still adds it only once.
**Who:** staff · **Priority:** P2 · **Kind:** functional  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A QR code or Code 128 barcode containing A-0004 (the app code of Back cover A15). Make its label in Labels (see LB-01) and show the PDF on the laptop screen, or use any barcode generator.

1. Tap “New bill”. Point the camera at the A-0004 code and hold it still for 5 seconds.
2. Move the camera off the code for at least 3 seconds, then point it back at the code.

**Expected:** Step 1: one buzz and “Added”. A single line “Back cover A15 × 1” ₹399 appears, and holding still does not add more. Step 2: one more buzz, and the line becomes “Back cover A15 × 2” ₹798 with “Includes GST ₹121.72”.

**Automated:** manual

### NB-07 Scanning a phone model code opens the list to choose the handset by IMEI
**Who:** staff · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data reset (3 Phone A15 handsets in Shop 1). Signed in as staff 9000000002 / demo-shop-1. A QR code or barcode containing P-0001 (the code of Phone A15).

1. Tap “New bill” and scan the P-0001 code.
2. Tap the row with IMEI 350000000001004.
3. Scan P-0001 again.
4. Tap “Back”.

**Expected:** Step 1: the “Add item” screen opens with P-0001 in “Or type a name or code” and the text “Choose the phone by its IMEI”. It lists three rows “Phone A15, 6 GB, 128 GB, blue” with IMEI 350000000001002, 350000000001004 and 350000000001006, each ₹48,250. Step 2: back on New bill with that handset. Step 3: only 350000000001002 and 350000000001006 are listed. Step 4: back on the bill with still one phone.

**Automated:** manual

### NB-08 Add by name finds items by words, by app code and by IMEI, and hides a handset already on the bill
**Who:** staff · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data reset. Signed in as staff 9000000002 / demo-shop-1.

1. Tap “New bill”, then tap “Add by name”.
2. Look at the list before typing anything.
3. Type a15.
4. Replace the text with A-0007.
5. Replace the text with xyz.
6. Replace the text with 350000000001004 and tap the row.
7. Tap “Add by name” again and type a15.

**Expected:** Step 1: the “Add item” screen has “Back” and “Or type a name or code”. Step 2: Shop 1's items are listed with prices. Accessories show “<n> in stock” (for example “Back cover A15”, 3 in stock, ₹399), “Fast charger 25 W” shows “Not in stock”, and phones show “IMEI …”. Step 3: “Back cover A15”, three “Phone A15, 6 GB, 128 GB, blue” rows (IMEI 350000000001002, …004, …006) and “Tempered glass A15”. Step 4: “Power bank 10,000 mAh”, 20 in stock, ₹549. Step 5: “Not found in this shop”. Step 6: one phone row. Tapping it returns to the bill with that phone. Step 7: only the 350000000001002 and 350000000001006 handsets are listed.

**Automated:** supabase/tests/sales.test.sql

### NB-09 An unknown barcode says not found. A long web-address QR on a box is ignored.
**Who:** staff · **Priority:** P3 · **Kind:** negative  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A product barcode that is not in the app (for example a grocery pack) and a QR code holding a web address longer than 40 characters (for example from a phone box).

1. Tap “New bill” and scan the grocery barcode.
2. Scan the long web-address QR code.

**Expected:** Step 1: a red “Not found in this shop: <the scanned code>” appears and nothing is added. Step 2: nothing happens: no buzz, no message, nothing added.

**Automated:** manual

### NB-10 Camera permission, Open settings and the torch. Add by name still works without the camera.
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Signed in (staff 9000000002 or owner 9000000001, password demo-shop-1). The app's camera permission has been removed in Android Settings > Apps > the app > Permissions.

1. Tap “New bill”.
2. Tap “Allow camera” and choose “Don't allow” in the Android prompt. Repeat if Android asks again.
3. Tap “Add by name” and add “Back cover A15”.
4. Tap “Open settings”, allow Camera, go back to the app, and close and reopen New bill if the box has not changed.
5. Tap “Light on”, then tap “Light off”.

**Expected:** Step 1: the camera box says “Allow the camera to scan codes” and has an “Allow camera” button. Step 2: once Android will not ask again, the button changes to “Open settings”. Step 3: the item is added normally without the camera. Step 4: the live camera picture shows with “Scan IMEI, barcode or QR label”. Step 5: the torch turns on and the label changes to “Light off”. Then the torch turns off and the label is “Light on” again.

**Automated:** manual

### NB-11 A sold IMEI can never be billed again
**Who:** staff · **Priority:** P1 · **Kind:** negative  
**Before you start:** Demo data reset. Signed in as staff 9000000002 / demo-shop-1. The Phone A15 with IMEI 350000000001010 / 350000000001011 was already sold on S1/<FY>/0001. Optional: a barcode of 350000000001010.

1. Tap “New bill” and scan 350000000001010 (skip if you have no barcode).
2. Tap “Add by name”, type 350000000001011 and tap the row.
3. Tap “Back”. Sell IMEI 350000000001002 (as in NB-01, or the phone alone with “Rest” beside “Cash” and “Save bill”).
4. Tap “Next bill”. Tap “Add by name”, type 350000000001002 and tap the row. Then replace the text with a15.

**Expected:** Step 1: a red “This phone is already sold: 350000000001010” appears and nothing is added. Step 2: the row is listed, but tapping it shows a red “This phone is already sold”. The screen stays open and nothing is added. Step 4: “This phone is already sold” again. a15 lists only the 350000000001004 and 350000000001006 handsets. On the Stock tab, Phone A15 in Shop 1 is down by one.

**Automated:** supabase/tests/sales.test.sql

### NB-12 A phone in another shop: the owner is told where it is, staff simply cannot find it
**Who:** both · **Priority:** P1 · **Kind:** security  
**Before you start:** Demo data reset (IMEI 350000000001008 is a Phone A15 in Shop 2). Owner 9000000001 and staff 9000000002, password demo-shop-1. The owner's New bill is selling from Shop 1. Optional: a barcode of 350000000001008.

1. As owner: tap “New bill” (subtitle “Shop 1”). Tap “Add by name”, type 350000000001008 and tap the row.
2. As owner: tap “Back” and scan the 350000000001008 barcode, if you have it.
3. As staff: tap “New bill”, tap “Add by name” and type 350000000001008.
4. As staff: tap “Back” and scan the barcode, if you have it.

**Expected:** Step 1: the row “Phone A15, 6 GB, 128 GB, blue” with “IMEI 350000000001008” is listed, but tapping it shows a red “This phone is in another shop”. Nothing is added. Step 2: “This phone is in another shop: 350000000001008”. Step 3: “Not found in this shop”, because staff cannot see Shop 2's stock. Step 4: “Not found in this shop: 350000000001008”.

**Automated:** supabase/tests/sales.test.sql; supabase/tests/access_and_home.test.sql

### NB-13 Accessory quantity is capped at the shop's stock. Out-of-stock items cannot be added.
**Who:** staff · **Priority:** P1 · **Kind:** negative  
**Before you start:** Demo data reset (Shop 1 has Back cover A15 ×3 and Fast charger 25 W ×0). Signed in as staff 9000000002 / demo-shop-1.

1. Tap “New bill”. Three times: tap “Add by name”, type cover, tap “Back cover A15”.
2. Tap “Add by name”, type cover and tap “Back cover A15” a fourth time.
3. Replace the text with fast charger and tap “Fast charger 25 W”.

**Expected:** Step 1: the bill shows “Back cover A15 × 3”, ₹1,197, with “Includes GST ₹182.60”. Step 2: a red “No more in stock” appears on Add item. The screen stays open and the bill is still × 3. Scanning an A-0004 code now would show “No more in stock: A-0004”. Step 3: the row hint reads “Not in stock” (₹249). Tapping it shows a red “Not in stock” and nothing is added.

**Automated:** supabase/tests/sales.test.sql

### NB-14 The same IMEI on two phones at once: the second save is refused and nothing of it is kept
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data reset. Two phones: phone A signed in as staff 9000000002, phone B as owner 9000000001 (password demo-shop-1), both selling from Shop 1. Have Amol Shinde's mobile number ready (demo customer, owes ₹6,400).

1. On both phones: tap “New bill”, tap “Add by name”, type 350000000001006 and add the phone.
2. Phone B: type Amol Shinde's number in “Customer mobile” and 10,000 in “Cash”.
3. Phone A: tap “Rest” beside “Cash”, then tap “Save bill”.
4. Phone B: tap “Save, WhatsApp”.
5. Phone B: tap “Close”, then “Leave”. Open Home > “See bills”, then Customers > Amol Shinde.
6. Save any new bill in Shop 1.

**Expected:** Step 3: phone A shows “Bill saved” (S1/26-27/0002 on fresh data). Step 4: phone B shows a red “Not in stock any more, so nothing was saved: Phone A15 350000000001006”, stays on the bill and does not open WhatsApp. Step 5: only phone A's bill is listed, and Amol Shinde still owes ₹6,400 (no due, payment or customer change was kept). Step 6: the new bill gets the very next number (S1/26-27/0003). No number is skipped.

**Automated:** supabase/tests/sales.test.sql

### NB-15 The last piece of an accessory sold on two phones at once: the second is refused
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data reset (USB-C cable 1 m: 1 piece in Shop 1). Two phones as in NB-14, both selling from Shop 1.

1. On both phones: tap “New bill”, tap “Add by name”, type usb and tap “USB-C cable 1 m” (1 in stock).
2. Phone A: tap “Rest” beside “Cash”, then tap “Save bill”.
3. Phone B: tap “Rest” beside “Cash”, then tap “Save bill”.
4. Open the Stock tab and search usb.

**Expected:** Step 2: phone A shows “Bill saved”. Step 3: phone B shows a red “Not enough in stock, so nothing was saved: USB-C cable 1 m” and stays on the bill. Step 4: USB-C cable 1 m shows 0 in Shop 1 (out of stock), not -1.

**Automated:** supabase/tests/sales.test.sql

### NB-16 Line screen: change an accessory's quantity, with the stock limit and whole-number checks. A phone has no quantity.
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data reset. Signed in as staff 9000000002 / demo-shop-1. A New bill with a Phone A15 (any Shop 1 IMEI) and “Back cover A15 × 1”.

1. Tap the “Back cover A15 × 1” line.
2. Tap “−” once.
3. Tap “+” twice, then tap “Save changes”.
4. Tap the line again, type 4 in “How many?” and tap “Save changes”.
5. Try 0, then empty, then 1.5, tapping “Save changes” each time.
6. Type 2 and tap “Save changes”.
7. Tap the phone line.

**Expected:** Step 1: the title is “Back cover A15”, the subtitle “3 in stock”, with “Back” at top right. “How many?” shows 1 between “−” and “+”. Below are “Price of one, with GST” (₹ 399) and “Usual price ₹399”, and the footer has “Remove” and “Save changes”. Step 2: it stays at 1. Step 3: the bill shows “Back cover A15 × 3” ₹1,197. Step 4: a red “No more in stock” appears under “How many?” and the screen stays open. Step 5: “Enter a whole number” each time. Step 6: the bill shows “Back cover A15 × 2” ₹798, and the footer shows ₹49,048 with “Includes GST ₹7,481.88”. Step 7: the subtitle is “IMEI 3500000000010xx” and there is no “How many?” box, only the price.

**Automated:** supabase/tests/sales.test.sql

### NB-17 Removing lines updates the totals. An empty bill hides the payment part and cannot be saved.
**Who:** staff · **Priority:** P2 · **Kind:** functional  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A New bill with a Phone A15 and “Back cover A15 × 1”, and nothing typed in the payment boxes.

1. Tap the “Back cover A15 × 1” line and tap “Remove”.
2. Tap the phone line and tap “Remove”.
3. Tap “Save bill”.
4. Tap “Close”.

**Expected:** Step 1: back on the bill with only the phone, ₹48,250, “Includes GST ₹7,360.16” and “Pending ₹48,250”. Step 2: “Nothing on this bill yet”. The bill type choice, “Customer mobile”, Cash / UPI / Card and Pending are hidden, and the footer shows ₹0 and “Includes GST ₹0”. Step 3: a red “Add at least one item” appears. Step 4: back to Home without the leave question.

**Automated:** manual

### NB-18 Staff may change a price on a Simple bill: the total and GST follow
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A New bill with a Phone A15 (any Shop 1 IMEI) and “Simple bill” selected.

1. Tap the phone line.
2. Replace the price with 47,500 and tap “Save changes”.
3. Tap “Rest” beside “Cash” and tap “Save bill”.

**Expected:** Step 1: an editable “Price of one, with GST” box shows 48250, with “Usual price ₹48,250” under it. Step 2: the line shows ₹47,500, the total ₹47,500 and “Includes GST ₹7,245.76”. Step 3: “Bill saved” shows Total ₹47,500 and “Includes GST ₹7,245.76”.

**Automated:** packages/shared/src/shared.test.ts; supabase/tests/sales.test.sql

### NB-19 Staff cannot change a price on a GST invoice. Switching to GST puts edited prices back to usual.
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A New bill with a Phone A15 on “Simple bill”, its price changed to 47,500 as in NB-18.

1. Tap “GST invoice”.
2. Tap the phone line.
3. Tap “Save changes”.
4. Tap “Simple bill”.

**Expected:** Step 1: the line goes back to ₹48,250, with total ₹48,250 and “Includes GST ₹7,360.16”. Step 2: “Price of one, with GST” shows as plain text ₹48,250, with no box and no “Usual price” line. Step 3: the line stays ₹48,250. Step 4: the line stays ₹48,250 (the discount is not restored) and can be edited again. Note for the builder: only the app enforces this rule; create_sale accepts any price.

**Automated:** manual

### NB-20 Owner may change a price on both Simple bill and GST invoice, and the price stays when switching
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in as owner 9000000001 / demo-shop-1. The bill sells from Shop 1.

1. Tap “New bill”, add a Phone A15 (any Shop 1 IMEI) and tap “GST invoice”.
2. Tap the phone line, change the price to 47,000 and tap “Save changes”.
3. Tap “Simple bill”, then “GST invoice” again.
4. Tap “Rest” beside “Cash” and tap “Save bill”.

**Expected:** Step 2: the price box can be edited on a GST invoice and shows “Usual price ₹48,250”. After saving, the line is ₹47,000 with “Includes GST ₹7,169.50”. Step 3: the line stays ₹47,000 both times. Step 4: “Bill saved” shows “…, Shop 1, Walk-in customer, GST invoice” and Total ₹47,000.

**Automated:** manual

### NB-21 Price box accepts rupees with paise and commas, and refuses anything else
**Who:** staff · **Priority:** P2 · **Kind:** negative  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A Simple bill with “Back cover A15 × 1”.

1. Tap the line, clear the price box and tap “Save changes”.
2. Type abc (if the keypad allows letters) and tap “Save changes”.
3. Type 100.555 and tap “Save changes”.
4. Type 399.50 and tap “Save changes”.
5. Open the line again, type 1,000 and tap “Save changes”.

**Expected:** Steps 1 to 3: a red “Enter an amount in rupees” appears under the box. The screen stays open and the bill line does not change. Step 4: the line shows ₹399.50, the total ₹399.50 and “Includes GST ₹60.94”. Step 5: the line shows ₹1,000.

**Automated:** packages/shared/src/shared.test.ts

### NB-22 GST is worked out per line and rounded per line. The phone and the saved bill agree.
**Who:** staff · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data reset. Signed in as staff 9000000002 / demo-shop-1.

1. Tap “New bill” and add “USB-C cable 1 m” (₹299) and “Earphones” (₹449).
2. Read the footer.
3. Tap “GST invoice”, tap “Rest” beside “Cash”, then tap “Save bill”.
4. Tap “Send on WhatsApp”, choose your own chat and read the text without sending.
5. Tap “Next bill” and add “Phone stand” (₹649).

**Expected:** Step 2: the total is ₹748 with “Includes GST ₹114.12” (₹45.62 + ₹68.50, each line rounded; rounding the whole bill once would wrongly give ₹114.10). Step 3: “Bill saved” shows Total ₹748 with “Includes GST ₹114.12”. Step 4: “Before GST: ₹633.88”, “CGST: ₹57.06”, “SGST: ₹57.06”, “*Total: ₹748*”. Step 5: “Includes GST ₹99”.

**Automated:** packages/shared/src/shared.test.ts; supabase/tests/sales.test.sql

### NB-23 GST on a line with quantity is worked on the line total, not piece by piece
**Who:** staff · **Priority:** P1 · **Kind:** data  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1.

1. Tap “New bill”, tap “Add by name”, type power and tap “Power bank 10,000 mAh”.
2. Tap the line, tap “+” once and tap “Save changes”.
3. Tap “Rest” beside “Cash” and tap “Save bill”.

**Expected:** Step 2: the bill shows “Power bank 10,000 mAh × 2” ₹1,098 with “Includes GST ₹167.50” (worked on the ₹1,098 line; two pieces worked one at a time would give ₹167.48). Step 3: “Bill saved” shows “Power bank 10,000 mAh × 2” ₹1,098, Total ₹1,098 and “Includes GST ₹167.50”.

**Automated:** packages/shared/src/shared.test.ts; supabase/tests/sales.test.sql

### NB-24 Split payment Cash / UPI / Card: Rest fills only what is left, and Pending updates live
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A New bill with a Phone A15 and Back cover A15 (₹48,649) and no customer mobile.

1. Look at the payment part with all boxes empty.
2. Tap “Rest” beside “Cash”.
3. Change Cash to 20,000.
4. Tap “Rest” beside “UPI”.
5. Change UPI to 25,000, then tap “Rest” beside “Card”.
6. Change Card to 3,648.50, then tap “Rest” beside “Card” again.
7. Clear UPI and Card, type 48,649 in Cash, then tap “Rest” beside “UPI”.
8. Set Cash to 20,000, UPI to 25,000 and Card with “Rest”, then tap “Save bill”.
9. Open the Money tab with “Today” selected.

**Expected:** Step 1: Pending ₹48,649 in red. Step 2: Cash shows 48,649 and Pending ₹0 (not red). Step 3: Pending ₹28,649. Step 4: UPI shows 28,649 and Pending ₹0. Step 5: Pending ₹3,649, then Card shows 3,649 and Pending ₹0. Step 6: Pending ₹0.50, then Card is back to 3,649 and Pending ₹0. Step 7: UPI stays empty because nothing is left, and Pending is ₹0. Step 8: “Bill saved” shows Walk-in customer, ₹48,649 and no Pending row. Step 9: “Cash in” is up by ₹20,000 and “UPI and card in” by ₹28,649.

**Automated:** supabase/tests/sales.test.sql

### NB-25 Paying more than the total is blocked, including after an item is removed
**Who:** staff · **Priority:** P1 · **Kind:** negative  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A New bill with Back cover A15 and Tempered glass A15 (₹748) and no customer mobile.

1. Tap “Rest” beside “Cash”.
2. Tap the “Tempered glass A15 × 1” line and tap “Remove”.
3. Tap “Save bill”.
4. Change Cash to 500.
5. Tap “Rest” beside “Cash”, then tap “Save bill”.

**Expected:** Step 1: Cash shows 748 and Pending ₹0. Step 2: the total becomes ₹399 and a red “This is more than the total” appears under the payment boxes. Pending shows ₹0. Step 3: the same red message shows above the total and nothing is saved. Step 4: the message stays. Step 5: Cash becomes 399, the message goes away and the bill saves (Walk-in customer, ₹399).

**Automated:** supabase/tests/sales.test.sql

### NB-26 A payment box with an unreadable amount shows an error and blocks saving
**Who:** staff · **Priority:** P2 · **Kind:** negative  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A New bill with Back cover A15 and no customer mobile.

1. Type 10.555 in “Cash”.
2. Tap “Save bill”.
3. Clear Cash and type 5..5 in “UPI”.
4. Clear UPI, tap “Rest” beside “Cash” and tap “Save bill”.

**Expected:** Step 1: the Cash box turns red with “Enter an amount in rupees” under it. Step 2: “Enter an amount in rupees” shows above the total and nothing is saved. Step 3: the same error shows under UPI, and Cash has no error once empty. Step 4: no errors are left and the bill saves.

**Automated:** packages/shared/src/shared.test.ts

### NB-27 Money left pending needs a customer mobile, on both Simple bill and GST invoice
**Who:** staff · **Priority:** P1 · **Kind:** negative  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. Have Ganesh Patil's mobile number ready (demo customer, owes ₹8,000).

1. Tap “New bill”, add Back cover A15, leave the mobile and all payment boxes empty, and tap “Save bill”.
2. Type 100 in “Cash” and tap “Save bill”.
3. Tap “GST invoice” and tap “Save bill”.
4. Type Ganesh Patil's number and tap “Save, WhatsApp”. Do not press send in WhatsApp.

**Expected:** Step 1: a red “Enter the customer's mobile number” appears with Pending ₹399, and nothing is saved. Step 2: the same message, with Pending ₹299. Step 3: the same message, because a GST invoice also needs a customer when money is owed. Step 4: “Bill saved” shows Ganesh Patil, GST invoice and a red Pending of ₹299. Ganesh Patil now owes ₹8,299.

**Automated:** supabase/tests/sales.test.sql

### NB-28 Customer mobile: wrong numbers are refused, and +91, a leading 0 and spaces are understood
**Who:** staff · **Priority:** P2 · **Kind:** negative  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A New bill with Back cover A15 and Cash filled with “Rest”. Have Ganesh Patil's mobile number ready.

1. In “Customer mobile” type any 5 digits.
2. Tap “Save bill”.
3. Replace it with any 10-digit number that starts with 1, 2, 3, 4 or 5, and tap “Save bill”.
4. Replace it with Ganesh Patil's number with a 0 in front.
5. Replace it with +91, a space, then his number with a space in the middle.

**Expected:** Step 1: the button stays “Save bill”, and no name box or “Already owes” appears. Step 2: a red “Enter a 10-digit mobile number” appears and nothing is saved. Step 3: the same message. Steps 4 and 5: “Ganesh Patil” and “Already owes ₹8,000” appear, and the button changes to “Save, WhatsApp”.

**Automated:** packages/shared/src/shared.test.ts

### NB-29 “Already owes”: staff see only their shop's dues, the owner sees all shops
**Who:** both · **Priority:** P2 · **Kind:** security  
**Before you start:** Demo data reset. Staff 9000000002 and owner 9000000001, password demo-shop-1. Have the mobile numbers of Santosh Mane (owes ₹800 to Shop 1 and ₹1,500 to Shop 2) and Ganesh Patil ready.

1. As staff: tap “New bill”, add any item and type Santosh Mane's number in “Customer mobile”.
2. Replace it with Ganesh Patil's number.
3. As owner (selling from Shop 1): repeat steps 1 and 2.

**Expected:** Step 1: “Santosh Mane” with “Already owes ₹800” (Shop 1 only). Step 2: “Ganesh Patil”, “Already owes ₹8,000”. Step 3: the owner sees “Already owes ₹2,300” for Santosh Mane (both shops) and ₹8,000 for Ganesh Patil.

**Automated:** supabase/tests/customers.test.sql

### NB-30 Customer's GSTIN: shown only on a GST invoice, turned to capitals, and must be 15 characters
**Who:** staff · **Priority:** P2 · **Kind:** negative  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A New bill with Back cover A15 and no mobile.

1. With “Simple bill” selected, look for a GSTIN box.
2. Tap “GST invoice”.
3. In “Customer's GSTIN (optional)” type 27abcde 1234f1z5, then try to type one more character.
4. Delete the last character (14 left), tap “Rest” beside “Cash” and tap “Save bill”.
5. Type 5 at the end again.
6. Delete the last character again, tap “Simple bill” and tap “Save bill”.

**Expected:** Step 1: there is no GSTIN or Address box. Step 2: “Customer's GSTIN (optional)” and “Address (optional)” appear. Step 3: the box shows 27ABCDE1234F1Z5 (capitals, no space) and takes no 16th character. Step 4: a red “A GSTIN has 15 letters and numbers” appears and nothing is saved. Step 5: the message goes away. Step 6: the boxes hide and the bill saves as a Simple bill for a walk-in customer.

**Automated:** packages/shared/src/shared.test.ts

### NB-31 A fully paid GST invoice needs no customer, but a buyer GSTIN typed without a mobile must not be lost
**Who:** staff · **Priority:** P2 · **Kind:** functional  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1.

1. Tap “New bill”, add Back cover A15, tap “GST invoice”, leave “Customer mobile” empty, tap “Rest” beside “Cash” and tap “Save bill”.
2. Tap “Next bill”. Add Tempered glass A15, tap “GST invoice” and type 27ABCDE1234F1Z5 in “Customer's GSTIN (optional)”. Leave the mobile empty, tap “Rest” beside “Cash” and tap “Save bill”.
3. Tap “Send on WhatsApp”, choose your own chat and read the text without sending.

**Expected:** Step 1: “Bill saved” shows “…, Walk-in customer, GST invoice”, ₹399 and “Includes GST ₹60.86”. Steps 2 and 3: the buyer's GSTIN must not be silently dropped. Either the invoice text shows “GSTIN 27ABCDE1234F1Z5”, or the app asks for the customer's mobile before saving. Today the app sends the GSTIN only when a mobile is entered, so this is expected to fail: log it for the builder.

**Automated:** supabase/tests/sales.test.sql

### NB-32 A GST invoice is refused while the business GSTIN is not set. A Simple bill still works.
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Signed in as owner 9000000001 / demo-shop-1. The business GSTIN is 27AAAAA0000A1Z5 (demo).

1. On Home tap the shop name, then “Business & shops”. Clear “GSTIN” and tap “Save business”.
2. Go back to Home and tap “New bill”. Add Back cover A15, tap “GST invoice”, tap “Rest” beside “Cash” and tap “Save bill”.
3. Tap “Simple bill” and tap “Save bill”.
4. Open “Business & shops” again, type 27AAAAA0000A1Z5 in “GSTIN” and tap “Save business”.

**Expected:** Step 1: “Saved” appears. Step 2: a red “The shop's GSTIN is not set, so a GST invoice cannot be made” appears and nothing is saved. Step 3: the bill saves as a Simple bill. Step 4: “Saved” appears and GST invoices work again.

**Automated:** manual

### NB-33 Invoice numbers run in sequence per shop and financial year, shared by Simple bills and GST invoices
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data reset (the seed already used S1/<FY>/0001). Testing in financial year 2026-27; in a later year, read 26-27 as that year. Staff 9000000002 and owner 9000000001, password demo-shop-1.

1. As staff: save a Simple bill with Back cover A15 (“Rest” beside “Cash”).
2. Tap “Next bill”. Save a GST invoice with Tempered glass A15 (“Rest” beside “Cash”).
3. As owner: tap “New bill”, choose “Shop 2” under “Selling from”, add Earphones and save with “Rest” beside “Cash”.
4. As owner: set Home to “All shops” and tap “See bills”.

**Expected:** Step 1: S1/26-27/0002. Step 2: S1/26-27/0003 (Simple bills and GST invoices share one sequence). Step 3: S2/26-27/0001. Step 4: the bills are listed newest first with the shop name in each hint. Each number has at most 16 characters, and no number is missing or repeated.

**Automated:** supabase/tests/sales.test.sql

### NB-34 Owner chooses the selling shop. The shop is fixed once an item is on the bill.
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data reset. Signed in as owner 9000000001 / demo-shop-1.

1. On Home tap the shop name, choose “All shops” and close the sheet. Tap “New bill”.
2. Under “Selling from” tap “Shop 2”.
3. Tap “Add by name” and type a15.
4. Replace the text with fast charger and tap “Fast charger 25 W”.
5. Tap the line and tap “Remove”.
6. Add Fast charger 25 W again, tap “Rest” beside “Cash”, tap “Save bill”, then tap “Next bill”.
7. Close, set Home to “Shop 2”, and tap “New bill”.

**Expected:** Step 1: subtitle “Shop 1”, and “Selling from” shows “Shop 1” (selected) and “Shop 2”. Step 2: the subtitle changes to “Shop 2”. Step 3: only one Phone A15 row (IMEI 350000000001008), and “Back cover A15” shows 12 in stock. Step 4: the row shows 12 in stock, ₹249. The item is added and “Selling from” disappears. Step 5: “Selling from” comes back. Step 6: “Bill saved” shows “…, Shop 2, …” with an S2/ number, and “Next bill” keeps Shop 2. Step 7: the subtitle is “Shop 2” and Shop 2 is preselected.

**Automated:** supabase/tests/sales.test.sql

### NB-35 Staff sell only from their own shop
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Demo data reset. Signed in as staff 9000000002 / demo-shop-1 (Shop 1).

1. Tap “New bill”.
2. Tap “Add by name” and type a15.
3. Replace the text with fast charger.
4. Add any item, then remove it again.

**Expected:** Step 1: subtitle “Shop 1”, and there is no “Selling from” choice. Step 2: only the three Shop 1 handsets are listed (350000000001002, …004, …006), and “Back cover A15” shows 3 in stock, not Shop 2's 12. Step 3: “Fast charger 25 W” shows “Not in stock”, even though Shop 2 has 12. Step 4: “Selling from” never appears.

**Automated:** supabase/tests/sales.test.sql; supabase/tests/access_and_home.test.sql

### NB-36 Staff never see purchase cost or profit anywhere in the New bill flow
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. Phone A15 costs ₹43,000 and Back cover A15 costs ₹200 (owner-only data).

1. Tap “New bill”, tap “Add by name” and scroll through the whole list.
2. Add a Phone A15 and Back cover A15, and open each line.
3. Tap “Rest” beside “Cash”, tap “Save bill” and read the “Bill saved” screen.
4. Tap “Send on WhatsApp”, choose your own chat and read the text without sending.

**Expected:** Every screen shows only selling prices (₹48,250, ₹399), quantities, stock counts and GST. “Usual price” equals the selling price. No cost (₹43,000, ₹200), margin or profit appears anywhere: not in the list, the line screens, the footer, the saved bill or the WhatsApp text.

**Automated:** supabase/tests/access_and_home.test.sql

### NB-37 Double-tapping Save makes one bill only
**Who:** staff · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data reset. Signed in as staff 9000000002 / demo-shop-1.

1. Tap “New bill”, add Back cover A15 and tap “Rest” beside “Cash”.
2. Tap “Save bill” three times as fast as you can.
3. Tap “Close”. Check Home > “See bills” and Back cover A15 on the Stock tab.
4. Save one more bill.

**Expected:** Step 2: the button shows a spinner and “Saving”, then ignores further taps. One “Bill saved” screen appears. Step 3: exactly one new ₹399 bill, and Back cover A15 in Shop 1 goes from 3 to 2. Step 4: it gets the next number in sequence with no gap.

**Automated:** supabase/tests/sales.test.sql

### NB-38 Saving with no internet keeps the bill, and saving again after reconnecting saves it once
**Who:** staff · **Priority:** P1 · **Kind:** data  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. Have Ganesh Patil's mobile number ready (owes ₹8,000).

1. Tap “New bill”, add Earphones (₹449), type Ganesh Patil's number and type 200 in “Cash”.
2. Turn on Airplane mode.
3. Tap “Save, WhatsApp”.
4. Turn off Airplane mode and wait for the connection.
5. Tap “Save, WhatsApp” again. Do not press send in WhatsApp.
6. Check Home > “See bills” and Ganesh Patil on the Customers tab.

**Expected:** Step 3: a red “No internet connection. Tap save again. It will not be saved twice.” appears, and the items, number and amounts all stay on the bill. Step 5: “Bill saved” shows Pending ₹249, and WhatsApp opens with the bill. Step 6: there is exactly one ₹449 bill for Ganesh Patil, and he owes ₹8,249.

**Automated:** supabase/tests/sales.test.sql

### NB-39 The connection drops after the bill reached the server: still one bill, and a later change is not lost silently
**Who:** staff · **Priority:** P2 · **Kind:** data  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. Airplane mode is in the quick settings for one-tap access. Timing varies, so repeat until each outcome has been seen.

1. Tap “New bill”, add Back cover A15 and tap “Rest” beside “Cash”.
2. Tap “Save bill” and switch Airplane mode on within a second.
3. If “Bill saved” appears, tap “Next bill” and start again at step 1.
4. When the red no-internet message shows: turn Airplane mode off and tap “Save bill” without changing anything.
5. Repeat steps 1 and 2. When the red message shows, clear Cash and tap “Rest” beside “UPI” instead, turn Airplane mode off, and tap “Save bill”.
6. Check Home > “See bills” and Back cover A15 on the Stock tab.

**Expected:** Step 4: “Bill saved” appears with only one bill made. Step 5: either “Bill saved” appears (the first try never arrived), or a red “This was already saved, without your last change. Close this and check the stock.” Step 6: each attempt made at most one bill, with no duplicate bills or invoice numbers, and stock went down exactly once per bill saved.

**Automated:** supabase/tests/sales.test.sql

### NB-40 Scanning and Add by name with no internet show a clear message and add nothing
**Who:** staff · **Priority:** P2 · **Kind:** negative  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. A code containing A-0004 to scan (optional).

1. Tap “New bill” and turn on Airplane mode.
2. Scan the A-0004 code.
3. Tap “Add by name” and type cover.
4. Turn off Airplane mode, change the search to cove, then tap “Back cover A15”.
5. Scan A-0004 again.

**Expected:** Step 2: a red “No internet connection” appears and nothing is added. Step 3: a red “No internet connection” appears on Add item. Step 4: the list loads and the item is added. Step 5: “Added”, and the line becomes × 2.

**Automated:** manual

### NB-41 Leaving an unsaved bill asks first (Close and Android back). Sub-screens never ask.
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in (staff 9000000002 or owner 9000000001, password demo-shop-1).

1. Tap “New bill”, then tap “Close” without adding anything.
2. Tap “New bill”, add Back cover A15 and tap “Close”.
3. Tap “Stay”.
4. Press Android back (button or gesture).
5. Tap “Leave”.
6. Tap “New bill” again.
7. Add an item. Open “Add by name” and tap “Back”. Open the line and press Android back.

**Expected:** Step 1: back on Home with no question. Step 2: a dialog asks “Leave without saving?” with “What you entered here will be lost.” and the buttons “Stay” and “Leave”. Step 3: still on the bill with the item. Step 4: the same dialog. Step 5: back on Home, nothing saved, and the Bills list is unchanged. Step 6: “Nothing on this bill yet”. Step 7: each time it returns to the bill with no dialog and nothing lost.

**Automated:** manual

### NB-42 After saving: Close leaves without a question, and Next bill starts a clean bill in the same shop
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Signed in (staff 9000000002 or owner 9000000001, password demo-shop-1).

1. Save a walk-in bill with Back cover A15 (“Rest” beside “Cash”).
2. Press Android back on “Bill saved”.
3. Save another walk-in bill and tap “Next bill”.
4. Add Earphones, tap “Rest” beside “Cash” and tap “Save bill”.

**Expected:** Step 1: the screen shows the title “Bill saved”, “Close”, and “Next bill” at the bottom. Step 2: back on Home with no question, and “Sold today” includes the bill. Step 3: “New bill” shows “Nothing on this bill yet” with the same shop subtitle, and no customer or payment boxes. Step 4: it saves as a separate bill with the next invoice number, and the earlier bill is unchanged.

**Automated:** manual

### NB-43 WhatsApp: the bill opens pre-filled in the customer's chat, nothing sends by itself, and it can be sent again
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. WhatsApp installed. Have Ganesh Patil's mobile number ready. Never press send to a demo customer.

1. Tap “New bill”, add Back cover A15, type Ganesh Patil's number and 100 in “Cash”, then tap “Save, WhatsApp”.
2. Read the WhatsApp message without sending it, then go back to the app.
3. Tap “Send on WhatsApp”.
4. Tap “Next bill”. Add Earphones with no mobile, tap “Rest” beside “Cash” and tap “Save bill”.
5. Tap “Send on WhatsApp”.

**Expected:** Step 1: WhatsApp opens through a wa.me link, straight in Ganesh Patil's chat (+91 number), with the text in the message box. Nothing is sent automatically. Step 2: the text reads “*Demo Mobiles*, Shop 1”, “Bill S1/26-27/000N”, today's date (e.g. “31 Dec 2026”), “Back cover A15 × 1: ₹399”, “*Total: ₹399*”, “Includes GST ₹60.86”, “Pending: ₹299”, “Thank you”. There is no HSN, CGST or GSTIN. The app still shows “Bill saved”. Step 3: WhatsApp opens again with the same text. Step 4: WhatsApp does not open by itself. Step 5: WhatsApp opens and asks which chat to use (there is no number). The text has no “Pending” line.

**Automated:** packages/shared/src/shared.test.ts

### NB-44 New bill in Marathi: screens, errors, dialog and the WhatsApp text
**Who:** both · **Priority:** P2 · **Kind:** localization  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. Have Ganesh Patil's mobile number ready. Do not press send in WhatsApp.

1. On Home tap “EN / मराठी” so that मराठी is dark, then tap “नवीन बिल”.
2. Check the empty screen.
3. Tap “नावाने जोडा” and add Back cover A15. Open its line, then go back.
4. Type 100 in “रोख”, leave the mobile empty and tap “बिल सेव्ह करा”.
5. Type Ganesh Patil's number and tap “सेव्ह, WhatsApp”. Read the message, then go back to the app.
6. Tap “पुढचे बिल”, add any item and tap “बंद करा”.
7. Tap “थांबा”, then switch the language back to EN on Home.

**Expected:** Step 2: “नवीन बिल”, “बंद करा”, “IMEI, बारकोड किंवा QR लेबल स्कॅन करा”, “लाइट चालू करा”, “बिलात अजून काही नाही”, “नावाने जोडा”, the footer “यात GST” and the button “बिल सेव्ह करा”. Step 3: Add item shows “वस्तू जोडा”, “किंवा नाव किंवा कोड टाका”, “3 स्टॉकमध्ये” and “मागे”. The line screen shows “किती?”, “एकाची किंमत, GST सह”, “नेहमीची किंमत ₹399”, “काढा” and “बदल सेव्ह करा”. The bill shows “साधे बिल” / “GST इनव्हॉइस”, “ग्राहकाचा मोबाइल”, “रोख”, “UPI”, “कार्ड”, each with “उरलेले”, and “उधार”. Step 4: “ग्राहकाचा मोबाइल नंबर टाका”. Step 5: “Ganesh Patil” and “आधीची उधारी ₹8,000”, then “बिल सेव्ह झाले”, “साधे बिल”, “WhatsApp वर पाठवा” and “पुढचे बिल”. The WhatsApp text has “बिल S1/…”, a Marathi date (e.g. “31 डिसें 2026”), “*एकूण: ₹399*”, “यात GST ₹60.86”, “उधार: ₹299” and “धन्यवाद”. Step 6: “सेव्ह न करता बाहेर पडायचे?”, “इथे भरलेली माहिती जाईल.”, “थांबा” and “बाहेर पडा”. Amounts keep ₹ and Indian grouping. No English is left apart from product and customer names and “IMEI”.

**Automated:** manual

### NB-45 Dark mode: New bill, Add item, line and Bill saved screens stay readable
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Signed in (staff or owner, password demo-shop-1). Android dark theme on.

1. Open “New bill” and add Phone A15 and Back cover A15.
2. Type 100 in “Cash” so Pending shows, and tap “Save bill” with no mobile to show an error.
3. Open “Add by name” and a line screen.
4. Fix the payment with “Rest”, save, and view “Bill saved”.

**Expected:** The background is dark and the text light. The camera bar keeps white text on black, and “Light on” is readable. Red errors, “Pending” and “Already owes” are light red and readable. The selected bill type is blue with readable text. The main button is orange with dark text, “Rest” and outline buttons are blue, and dividers are visible. The leave dialog also follows the dark theme. No white flashes or unreadable text.

**Automated:** manual

### NB-46 Largest text size, safe areas and keyboard: nothing is cut off and the footer stays usable
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Signed in (staff or owner, password demo-shop-1). Android Settings > Display: Font size and Display size set to the largest. A phone with a notch or gesture bar.

1. Open “New bill” and add Phone A15 and Power bank 10,000 mAh × 2.
2. Type a customer mobile, then fill Cash and UPI.
3. Tap into “Card” so the keyboard opens.
4. Scroll the bill and open a line screen.

**Expected:** Text grows and wraps, and long names such as “Phone A15, 6 GB, 128 GB, blue” are not cut (only a screen title may end with “…”). The big total ₹49,348 stays on one line by shrinking to fit. Each “Rest” stays visible and tappable beside its box. With the keyboard open, the Card box stays visible above the keyboard. The footer (message, total, main button) stays reachable. Nothing sits under the notch or gesture bar, and all buttons are at least 48 dp.

**Automated:** manual

### NB-47 TalkBack: buttons, boxes, scan results and errors are announced
**Who:** both · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** Signed in (staff or owner, password demo-shop-1). TalkBack turned on.

1. Open “New bill” and move through the screen.
2. Scan or add Back cover A15.
3. Move through the bill type choice, the payment boxes and the Rest buttons.
4. Tap “Save bill” with 1,000 in Cash.
5. Open the line screen and move to the “−” and “+” buttons.

**Expected:** “Close” and “Add by name” are read as buttons. The scan result (“Added”, or e.g. “Not found in this shop: …”) is announced. The bill type is read as a radio group with “Simple bill” checked. The boxes are read as “Customer mobile”, “Cash”, “UPI” and “Card”, and the Rest buttons as “Rest, Cash”, “Rest, UPI” and “Rest, Card”. The error “This is more than the total” is announced straight away. “One less” and “One more” are read on the quantity buttons.

**Automated:** manual

### NB-X01 Second GST invoice to a customer whose GSTIN was saved on the first: the GSTIN is not filled in again (possible bug, check with the accountant)
**Who:** staff · **Priority:** P2 · **Kind:** data  
**Before you start:** Staff 9000000002 on Shop 1, with internet. Sunita Jadhav exists (demo). Use the made-up GSTIN 27BBBBB0000B1Z5.

1. Home > New bill > Add by name > car charger > tap Car charger.
2. Type of bill: GST invoice. In Customer mobile, type Sunita Jadhav's demo number (from supabase/seed.sql).
3. In Customer's GSTIN (optional), type 27bbbbb0000b1z5. Tap Rest next to Cash. Tap Save, WhatsApp, read the message, then go back without sending.
4. Tap Next bill. Add Car charger again, choose GST invoice and type Sunita's number again.
5. Look at Customer's GSTIN (optional) and leave it as it is. Tap Rest next to Cash, then Save, WhatsApp, and read the message.

**Expected:** First invoice: the box shows 27BBBBB0000B1Z5 in capitals. The WhatsApp text has 'Tax invoice', 'GSTIN: 27AAAAA0000A1Z5', 'Sunita Jadhav, GSTIN 27BBBBB0000B1Z5', 'HSN 8517', 'Before GST: ₹507.62', 'CGST: ₹45.69', 'SGST: ₹45.69' and '*Total: ₹599*'. Second invoice, as the code works today: the Customer's GSTIN box is empty even though the GSTIN is saved on Sunita, and the saved invoice and WhatsApp text show 'Sunita Jadhav' with no GSTIN. Tax amounts are the same as the first invoice. Record this as a finding. A B2B tax invoice missing the buyer's GSTIN probably needs the saved GSTIN filled in automatically. Confirm with the owner and accountant.

**Automated:** supabase/tests/sales.test.sql

### NB-X02 Owner in 'All shops': New bill starts on Shop 1 already chosen, while Add stock asks for the shop
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Owner 9000000001 with 'All shops' chosen in the shop sheet. The Shop 2 handset with IMEI 350000000001008 is in stock.

1. Home > New bill. Read the subtitle and Selling from.
2. Tap Add by name, type 350000000001008 and tap the row; or scan that IMEI.
3. Change Selling from to Shop 2 and add the same IMEI again.
4. Tap Close, then Leave.
5. Home > Add stock. Read Which shop? and the subtitle. Add any item, then tap Save stock without choosing a shop.

**Expected:** New bill: the subtitle reads 'Shop 1' and Selling from has Shop 1 already selected, even though Home shows All shops. Adding 350000000001008 says 'This phone is in another shop: 350000000001008' and adds nothing. After switching to Shop 2 the phone is added, and Selling from disappears. Close asks 'Leave without saving?'. Add stock: no shop is chosen and the subtitle is empty. Save stock shows 'Choose the shop'. Record the difference for the owner: in All shops, a bill silently starts on Shop 1, so staff training should include checking Selling from.

**Automated:** manual

### NB-X03 Server limits the phone does not check: more than 1,000 of one item or a price above ₹10 crore (builder only)
**Who:** owner · **Priority:** P3 · **Kind:** negative  
**Before you start:** Local demo database only: this adds 1,000 Phone stands that cannot be removed in the app. Owner 9000000001 with Shop 1 in view.

1. Home > Add stock > Already in shop > Scan first item > type phone stand > tap Phone stand. Set How many? to 1000, leave the cost empty, tap Add to list, then Save stock and Done.
2. Home > New bill > Add by name > Phone stand. Tap the line, set How many? to 1001 and tap Save changes. Tap Rest next to Cash. Tap Save bill, then tap Save bill again.
3. Tap the line, set How many? to 1000, tap Save changes, tap Rest next to Cash, and tap Save bill.
4. Tap Next bill > Add by name > Car charger. Tap the line, set 'Price of one, with GST' to 100000001 and tap Save changes. Tap Rest next to Cash. Tap Save bill.

**Expected:** Step 2: the phone accepts 1001 (1,020 in stock), but each Save bill shows 'This could not be saved. Try again.'. Trying again never works and nothing is saved. Step 3: the bill saves normally. Step 4: the total shows ₹10,00,00,001 and Save bill shows 'Enter an amount in rupees'; nothing is saved. Record both as findings: the phone should explain these limits (the server allows 1 to 1,000 pieces per line and at most ₹10 crore per piece).

**Automated:** manual

## BL Bills: view, WhatsApp, cancel

### BL-01 Bills list opens from Home and shows the demo bill
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Builder reloaded the demo data today (npm run db:reset), so demo bill S1/26-27/0001 is dated today. App is online. Below, <today> means today's date as the app shows it, e.g. 31 Dec 2026.

1. Sign in with mobile 9000000001 and password demo-shop-1 (owner).
2. If the Home title is not 'Shop 1', tap the shop name at the top and choose 'Shop 1'.
3. Under 'Sold today', tap 'See bills'.
4. Check the list, then tap 'Back' (top right).
5. Sign out (tap the shop name, then 'Sign out'). Sign in with 9000000002 / demo-shop-1 (staff, Shop 1) and repeat steps 3-4.

**Expected:** 'Loading' spinner shows briefly. Then a screen titled 'Bills' with 'Back' at the top right. Exactly one row: title 'Ganesh Patil', small text 'S1/26-27/0001, <today>', amount '₹48,250' in normal colour (not red), with a > arrow. There is no shop name in the small text, because one shop is in view. 'Back' returns to Home. Staff see the same single row.

**Automated:** supabase/tests/access_and_home.test.sql (bills limited to the shop); screen layout manual

### BL-02 One bill (simple bill): items, total, GST inside the price, pending
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** As BL-01 (fresh demo data loaded today).

1. Sign in as owner 9000000001 / demo-shop-1 with 'Shop 1' in view.
2. Home > 'See bills' > tap the 'Ganesh Patil' row.
3. Read the whole screen from top to bottom, scrolling if needed.
4. Sign in as staff 9000000002 / demo-shop-1 and repeat steps 2-3.

**Expected:** Screen title 'Bill', 'Back' at the top right. At the top: 'S1/26-27/0001', and under it '<today>, Shop 1, Ganesh Patil, Simple bill'. One item row: 'Phone A15, 6 GB, 128 GB, blue × 1' with '₹48,250'. (The demo line has no IMEI text because the demo data does not store one. Bills made in the app show 'IMEI ...' under a phone.) Row 'Total' with small text 'Includes GST ₹7,360.16' and '₹48,250'. That is 18% GST inside the price: CGST ₹3,680.08 + SGST ₹3,680.08. Row 'Pending' with '₹8,000' in red (₹48,250 minus cash ₹18,400 minus UPI ₹21,850). Orange 'Send on WhatsApp' button. Owner only: an outline 'Cancel this bill' button below it. The screen shows no cost, no profit, no CGST/SGST split, no HSN and no GSTIN.

**Automated:** supabase/tests/sales.test.sql (GST is inside the price, CGST equals SGST); packages/shared/src/shared.test.ts (rupees use Indian grouping)

### BL-03 Staff: own shop only, no cancel, never any cost or profit
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Fresh demo data. Optional but better: BL-04 done, so a Shop 2 bill S2/26-27/0001 exists. Phone A15's owner-only cost in the demo data is ₹43,000. It must never appear for staff.

1. Sign in as staff 9000000002 / demo-shop-1.
2. Tap the shop name 'Shop 1' at the top of Home and read the 'Shop and login' sheet, then tap 'Close'.
3. Tap 'See bills' and read every row.
4. Open 'Ganesh Patil' (S1/26-27/0001) and scroll to the bottom.
5. Tap 'Send on WhatsApp' and read the pre-filled text. Do not press send. Go back to the app.

**Expected:** Sheet shows 'Demo Staff, Staff' and only 'Shop 1'. It has no 'Shop 2', no 'All shops' and no 'Business & shops'. The Bills list shows only Shop 1 bills: S2/26-27/0001 never appears. The bill shows selling prices, total, 'Includes GST ₹7,360.16' and 'Pending ₹8,000', but has no 'Cancel this bill' button. The list, the bill and the WhatsApp text show no cost (₹43,000 or any other), no profit and no margin. 'Send on WhatsApp' works for staff.

**Automated:** supabase/tests/access_and_home.test.sql (staff: only their own shop's bills, staff: no cost); supabase/tests/sales.test.sql (staff cannot cancel)

### BL-04 Owner: one shop vs All shops in the Bills list; staff never see Shop 2
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data (no Shop 2 bills yet).

1. Sign in as owner 9000000001 / demo-shop-1 with 'Shop 1' in view. Tap 'See bills', check the list, then tap 'Back'.
2. Tap the shop name, then choose 'Shop 2'. Tap 'See bills', check the list, then tap 'Back'.
3. Tap 'New bill'. 'Selling from' should show 'Shop 2' selected. Tap 'Add by name', type 'Phone stand' and tap 'Phone stand' (12 in stock, ₹649).
4. Tap 'Rest' next to 'Cash', tap 'Save bill', note the number on 'Bill saved', then tap 'Close'.
5. Tap 'See bills' (Shop 2 in view), then 'Back'.
6. Tap the shop name, choose 'All shops', then tap 'See bills'.
7. Sign out. Sign in as staff 9000000002 / demo-shop-1 and tap 'See bills'.

**Expected:** Step 1: one row, 'Ganesh Patil' with 'S1/26-27/0001, <today>' and no shop name. Step 2: 'No bills yet'. Step 4: 'Bill saved' shows 'S2/26-27/0001' and '<today>, Shop 2, Walk-in customer, Simple bill'. Its row is 'Phone stand × 1' ₹649, and Total shows 'Includes GST ₹99' and ₹649. Step 5: one row, 'Walk-in customer' with 'S2/26-27/0001, <today>' and ₹649. Step 6: two rows, newest first. First: 'Walk-in customer', 'S2/26-27/0001, <today>, Shop 2', ₹649. Second: 'Ganesh Patil', 'S1/26-27/0001, <today>, Shop 1', ₹48,250. The shop name is added only in All shops. Step 7: staff see only the S1/26-27/0001 row.

**Automated:** supabase/tests/access_and_home.test.sql (staff: only their own shop's bills); supabase/tests/sales.test.sql (each shop has its own numbers)

### BL-05 GST invoice: per-line GST rounding and the bill screen
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Fresh demo data. A team member's own mobile number with WhatsApp; never use a real customer's number. The business GSTIN is set (demo: 27AAAAA0000A1Z5).

1. Sign in as staff 9000000002 / demo-shop-1, or as owner with Shop 1 in view. Tap 'New bill'.
2. Tap 'Add by name'. In 'Or type a name or code', type 350000000001002 and tap 'Phone A15, 6 GB, 128 GB, blue' (IMEI 350000000001002, ₹48,250).
3. Tap 'Add by name', type 'Power bank' and tap 'Power bank 10,000 mAh' (20 in stock, ₹549).
4. In the bill-type switch, tap 'GST invoice'.
5. In 'Customer mobile', enter the team member's number. In 'Customer name (New customer)', enter Test Customer. In 'Customer's GSTIN (optional)', enter 27ABCDE1234F1Z5.
6. Tap 'Rest' next to 'Cash' and read the footer.
7. Tap 'Save, WhatsApp'. When WhatsApp opens, return to the app without sending (BL-06 checks the text).
8. Read 'Bill saved'. Then tap 'Close', tap 'See bills' and open the new top row.

**Expected:** Before saving: Cash shows 48,799, 'Pending' is ₹0, and the footer shows 'Includes GST ₹7,443.90' and ₹48,799. 'Bill saved' and the Bill screen both show 'S1/26-27/0002' and '<today>, Shop 1, Test Customer, GST invoice'. Rows: 'Phone A15, 6 GB, 128 GB, blue × 1' with small text 'IMEI 350000000001002' and ₹48,250. 'Power bank 10,000 mAh × 1' with ₹549. 'Total' with 'Includes GST ₹7,443.90' and ₹48,799. There is no 'Pending' row. GST is worked out per line: CGST = SGST = ₹3,680.08 + ₹41.87 = ₹3,721.95. Working it on the whole bill would wrongly give ₹3,721.96. On screen, only the 'GST invoice' label differs from a simple bill. CGST/SGST, HSN and GSTINs appear only in the WhatsApp text. Bills list top row: 'Test Customer', 'S1/26-27/0002, <today>', ₹48,799.

**Automated:** packages/shared/src/shared.test.ts (bill totals: GST inside the price, CGST equals SGST); supabase/tests/sales.test.sql (GST is inside the price, CGST equals SGST)

### BL-06 WhatsApp a GST invoice: right number, full tax invoice text, tap-to-send
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** BL-05 done (S1/26-27/0002 for Test Customer, with the team member's WhatsApp number). WhatsApp is installed on the test phone. In the text below, lines are separated by |.

1. Home > 'See bills' > open 'Test Customer' (S1/26-27/0002).
2. Tap 'Send on WhatsApp'.
3. Check which chat opens and compare the pre-filled text line by line.
4. Press send in WhatsApp (team member's own number only) and look at the sent message.

**Expected:** WhatsApp opens straight into the chat with the number typed as 'Customer mobile' (country code 91 added). The text is pre-filled, and nothing is sent until you press send. Text: *Demo Mobiles*, Shop 1 | GSTIN: 27AAAAA0000A1Z5 | Tax invoice S1/26-27/0002 | <today> | Test Customer, GSTIN 27ABCDE1234F1Z5 | (blank line) | Phone A15, 6 GB, 128 GB, blue × 1: ₹48,250 | IMEI 350000000001002 | HSN 8517 | Power bank 10,000 mAh × 1: ₹549 | HSN 8517 | (blank line) | Before GST: ₹41,355.10 | CGST: ₹3,721.95 | SGST: ₹3,721.95 | *Total: ₹48,799* | (blank line) | Thank you. There is no 'Includes GST' line and no 'Pending' line. Once sent, 'Demo Mobiles' and 'Total: ₹48,799' show in bold, and ₹ and × show correctly. Going back to the app shows the bill unchanged.

**Automated:** packages/shared/src/shared.test.ts (WhatsApp bill text); wa.me number manual

### BL-07 WhatsApp the demo simple bill: customer's number and simple bill text
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data; WhatsApp installed. The demo customers' numbers are made up and may belong to real people, so do NOT press send in this case. Lines below are separated by |.

1. Sign in as owner or staff (9000000001 or 9000000002, password demo-shop-1) with Shop 1 in view.
2. Home > 'See bills' > 'Ganesh Patil' > 'Send on WhatsApp'.
3. Check the chat it opens and read the pre-filled text. Do not send it.
4. Clear the text in WhatsApp and return to the app.

**Expected:** WhatsApp opens a chat to Ganesh Patil's saved mobile number with 91 in front: the same number that appears masked under his name on his Customers screen. Pre-filled text: *Demo Mobiles*, Shop 1 | Bill S1/26-27/0001 | <today> | (blank line) | Phone A15, 6 GB, 128 GB, blue × 1: ₹48,250 | (blank line) | *Total: ₹48,250* | Includes GST ₹7,360.16 | Pending: ₹8,000 | (blank line) | Thank you. There are no GSTIN, HSN, 'Before GST', CGST or SGST lines on a simple bill. The message is only this customer's own bill. Bills has no way to message several customers; promotions exist only in the owner's Customer report, for consented customers. The app records nothing when WhatsApp opens.

**Automated:** packages/shared/src/shared.test.ts (WhatsApp bill text); wa.me number manual

### BL-08 Walk-in bill: no number, WhatsApp opens the chat picker
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data with Earphones in stock in Shop 1 (demo: 4).

1. Sign in as staff 9000000002 / demo-shop-1. Tap 'New bill'.
2. Tap 'Add by name', type 'Earphones' and tap 'Earphones' (₹449).
3. Leave 'Customer mobile' empty. Tap 'Rest' next to 'Cash'.
4. Check the main button's label, then tap it.
5. On 'Bill saved', tap 'Send on WhatsApp'.
6. In WhatsApp, read the text, then go back without sending.
7. Tap 'Close', then 'See bills'.

**Expected:** The main button reads 'Save bill', not 'Save, WhatsApp'. After saving, WhatsApp does not open by itself. 'Bill saved' shows the next Shop 1 number (S1/26-27/0002 on fresh data) and '<today>, Shop 1, Walk-in customer, Simple bill'. Rows: 'Earphones × 1' ₹449. 'Total' with 'Includes GST ₹68.50' and ₹449. No 'Pending' row. 'Send on WhatsApp' opens WhatsApp's chat picker with no chat chosen, text already filled: *Demo Mobiles*, Shop 1 | Bill S1/26-27/0002 | <today> | (blank line) | Earphones × 1: ₹449 | (blank line) | *Total: ₹449* | Includes GST ₹68.50 | (blank line) | Thank you. The list row title is 'Walk-in customer'.

**Automated:** packages/shared/src/shared.test.ts (WhatsApp bill text); supabase/tests/sales.test.sql (a walk-in paying in full needs no name)

### BL-09 Large GST invoice with pending: Indian grouping and per-line GST
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Fresh demo data: all three Shop 1 phones are in stock. Team member's WhatsApp number as the customer; if 'Test Customer' already exists, its name appears by itself. Lines below are separated by |.

1. Sign in as staff 9000000002 / demo-shop-1 and tap 'New bill'.
2. Use 'Add by name' three times, typing 350000000001002, then 350000000001004, then 350000000001006, and tapping the Phone A15 row each time.
3. Tap 'GST invoice'. Enter the team member's number in 'Customer mobile'. If asked, enter Test Customer in 'Customer name (New customer)'.
4. In 'Cash', type 1,00,000. Read 'Pending' and the footer.
5. Tap 'Save, WhatsApp', read the WhatsApp text (sending to yourself is fine), then return.
6. Open the bill from 'See bills'.

**Expected:** Before saving: 'Pending' ₹44,750 in red, and the footer shows 'Includes GST ₹22,080.48' and ₹1,44,750. The bill has three rows 'Phone A15, 6 GB, 128 GB, blue × 1', each ₹48,250, with 'IMEI 350000000001002', 'IMEI 350000000001004' and 'IMEI 350000000001006'. 'Total' shows 'Includes GST ₹22,080.48' and ₹1,44,750. 'Pending' ₹44,750 in red; label '..., GST invoice'. WhatsApp text contains: Tax invoice S1/26-27/0002 | Test Customer | each phone line with its IMEI and 'HSN 8517' | Before GST: ₹1,22,669.52 | CGST: ₹11,040.24 | SGST: ₹11,040.24 | *Total: ₹1,44,750* | Pending: ₹44,750. GST is 3 × ₹7,360.16 = ₹22,080.48, worked out per line. ₹22,080.50 would mean whole-bill rounding, which is wrong. Amounts use Indian grouping (1,44,750, not 144,750).

**Automated:** packages/shared/src/shared.test.ts (rupees use Indian grouping; bill totals); supabase/tests/sales.test.sql (GST is inside the price, CGST equals SGST)

### BL-10 Dual-SIM phone sold by its IMEI 2: the bill shows IMEI 1
**Who:** both · **Priority:** P2 · **Kind:** data  
**Before you start:** Demo data with the phone 350000000001004 / 350000000001005 still in stock in Shop 1.

1. Sign in as staff 9000000002 / demo-shop-1 and tap 'New bill'.
2. Tap 'Add by name', type 350000000001005 (the second IMEI) and tap the Phone A15 row.
3. Note the IMEI shown under the line on 'New bill'. Tap 'Rest' next to 'Cash', then 'Save bill'.
4. Read the line on 'Bill saved'.
5. Tap 'Send on WhatsApp' and read the IMEI line, then return without sending.
6. Tap 'Next bill', then 'Add by name'. Type 350000000001005 and tap the row. Then type 350000000001004 and tap the row.
7. Close New bill. If asked 'Leave without saving?', tap 'Leave'.

**Expected:** Before saving, the line shows 'IMEI 350000000001005'. After saving, the bill line reads 'Phone A15, 6 GB, 128 GB, blue × 1' with 'IMEI 350000000001004' (IMEI 1 of that handset), and the WhatsApp text says 'IMEI 350000000001004'. Searching either IMEI afterwards shows the phone, and tapping it says 'This phone is already sold' in red. It cannot be sold again.

**Automated:** supabase/tests/sales.test.sql (either IMEI finds the phone; the line keeps its IMEI; the same IMEI cannot be sold twice)

### BL-11 Owner cancels a bill: confirmation, then the bill is marked Cancelled (not deleted)
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data loaded today.

1. Sign in as owner 9000000001 / demo-shop-1 with Shop 1 in view.
2. Home > 'See bills' > 'Ganesh Patil' (S1/26-27/0001).
3. Scroll down and tap 'Cancel this bill'.
4. Read the dialog, then tap 'Cancel bill'.
5. Read the bill screen again, then tap 'Back' and read the list row.

**Expected:** Dialog title 'Cancel this bill?', text 'The stock goes back and the money is marked as returned.', buttons 'Keep bill' and 'Cancel bill'. After 'Cancel bill', the button shows a spinner and then the screen refreshes by itself. A large red 'Cancelled' appears under '<today>, Shop 1, Ganesh Patil, Simple bill'. The item row and 'Total' ('Includes GST ₹7,360.16', ₹48,250) are still shown. The 'Pending' row, 'Send on WhatsApp' and 'Cancel this bill' are gone. The invoice number S1/26-27/0001 stays. In the list, the row reads 'Ganesh Patil', 'Cancelled, S1/26-27/0001, <today>', with ₹48,250 in red. The bill is still listed, not removed.

**Automated:** supabase/tests/sales.test.sql (the owner cancels)

### BL-12 Cancel puts the phone back in stock with its IMEI
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Fresh demo data. Before cancelling, as owner with Shop 1 in view: Stock tab > search 'Phone A15' > open it. Note 'In stock' 3, 'IMEIs in stock' listing 350000000001002, 350000000001004 and 350000000001006, and 'No movements yet'.

1. Cancel S1/26-27/0001 as in BL-11.
2. Open the 'Stock' tab, search 'Phone A15' in 'Search name, SKU or IMEI' and open it.
3. Tap 'Home' > 'New bill' > 'Add by name' and type 350000000001010.
4. Tap 'Close' without adding anything.

**Expected:** 'In stock' changes from 3 to 4. 'IMEIs in stock' now also lists 'IMEI 350000000001010' with 'Shop 1'. 'Recent movements' has a row 'Bill cancelled' with '<today>, Shop 1' and '+1'. In New bill, typing 350000000001010 finds 'Phone A15, 6 GB, 128 GB, blue' with 'IMEI 350000000001010' as sellable in Shop 1, not 'This phone is already sold'.

**Automated:** supabase/tests/sales.test.sql (the phone is back)

### BL-13 Cancel reverses the due and the payments: Home, Customers and Money update
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Fresh demo data loaded today, with no other bills or payments today. Before cancelling, as owner with Shop 1 in view, note: Home 'Sold today' ₹48,250 (Cash ₹18,400, UPI and card ₹21,850, Pending ₹8,000) and 'Customers owe you' ₹62,300, '14 customers'. Customers > Ganesh Patil: ₹8,000 in red. Money tab, 'Today': 'Sold' '1 bill' ₹48,250, 'Cash in' ₹18,400, 'UPI and card in' ₹21,850.

1. Cancel S1/26-27/0001 as in BL-11 and go back to Home. Do not pull to refresh.
2. Read Home.
3. Open 'Customers' > 'Ganesh Patil' and read the amount and 'History'. Tap the S1/26-27/0001 row.
4. Open 'Money' with 'Today' selected.
5. Tap the shop name, choose 'All shops', and read Home again.

**Expected:** Home (Shop 1): 'Sold today' ₹0 with 'No bills yet today'; 'Customers owe you' ₹54,300, '13 customers'. Ganesh Patil: 'No pending amount' and ₹0. His History row is 'S1/26-27/0001' with 'Cancelled, <today>, Phone A15, 6 GB, 128 GB, blue' and ₹48,250. Tapping it opens the cancelled bill. Money, Today: 'Sold' '0 bills' ₹0, 'Cash in' ₹0, 'UPI and card in' ₹0. The cash and UPI are recorded as returned, not erased. All shops Home: 'Customers owe you' ₹55,800, '13 customers' (₹63,800 before). Every number updates without a manual refresh.

**Automated:** supabase/tests/sales.test.sql (the due is reversed; the money is marked returned); supabase/tests/access_and_home.test.sql (cancelled bill left out of Home)

### BL-14 Cancel a Shop 2 accessory GST invoice from All shops: quantity returns
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Fresh demo data (Phone stand: 12 in Shop 2; no Shop 2 bills). Lines below are separated by |.

1. Sign in as owner 9000000001 / demo-shop-1. Tap the shop name and choose 'Shop 2'.
2. Tap 'New bill'. Use 'Add by name' twice, choosing 'Phone stand' each time, so the line reads 'Phone stand × 2'.
3. Tap 'GST invoice'. Leave 'Customer mobile' empty. Tap 'Rest' next to 'Card'. Tap 'Save bill'.
4. On 'Bill saved', check the screen, then tap 'Close'.
5. Check 'Money' (Today) and 'Stock' > 'Phone stand' with Shop 2 in view.
6. Tap the shop name and choose 'All shops'. Tap 'See bills' and open the 'Walk-in customer' S2 row.
7. Tap 'Send on WhatsApp', read the text in the chat picker and back out. Then tap 'Cancel this bill' > 'Cancel bill'.
8. Switch back to 'Shop 2'. Check 'Money' (Today) and 'Stock' > 'Phone stand'.

**Expected:** Footer before saving: 'Includes GST ₹198' and ₹1,298. 'Bill saved' shows 'S2/26-27/0001', '<today>, Shop 2, Walk-in customer, GST invoice', the row 'Phone stand × 2' ₹1,298, and no 'Cancel this bill' button, even for the owner. Money, Shop 2, Today: 'Sold' '1 bill' ₹1,298, 'UPI and card in' ₹1,298. Phone stand 'In stock' 10. The All shops list row says 'S2/26-27/0001, <today>, Shop 2'. WhatsApp text: *Demo Mobiles*, Shop 2 | GSTIN: 27AAAAA0000A1Z5 | Tax invoice S2/26-27/0001 | <today> | (empty buyer line) | (blank line) | Phone stand × 2: ₹1,298 | HSN 8517 | (blank line) | Before GST: ₹1,100 | CGST: ₹99 | SGST: ₹99 | *Total: ₹1,298* | (blank line) | Thank you. After cancelling: 'Cancelled'. Money, Shop 2, Today: 'Sold' '0 bills' ₹0, 'UPI and card in' ₹0. Phone stand 'In stock' 12. Movements show 'Bill cancelled' '+2' and 'Sale' '-2', both '<today>, Shop 2'. No customer dues change.

**Automated:** supabase/tests/sales.test.sql (stock is returned only once; a fully paid GST invoice needs no customer)

### BL-15 'Keep bill', tapping outside or Android back never cancels
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Fresh demo data; S1/26-27/0001 not cancelled.

1. Sign in as owner 9000000001 / demo-shop-1 with Shop 1 in view. Go to 'See bills' > 'Ganesh Patil'.
2. Tap 'Cancel this bill', then tap 'Keep bill'.
3. Tap 'Cancel this bill' again. Tap outside the dialog, then press Android back.
4. If the dialog is still open, tap 'Keep bill'.
5. Go back to Home and check 'Sold today'. Check Stock > 'Phone A15'.

**Expected:** The bill is not cancelled. No red 'Cancelled'. 'Pending ₹8,000', 'Send on WhatsApp' and 'Cancel this bill' are all still shown. The list row has no 'Cancelled' and its amount is not red. Home 'Sold today' is still ₹48,250 and Phone A15 'In stock' is still 3 for Shop 1. Only 'Cancel bill' cancels.

**Automated:** manual

### BL-16 Cancel is repeat-safe: double tap, and the same bill cancelled on two phones
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Fresh demo data. Two phones, both signed in as owner 9000000001 / demo-shop-1 with Shop 1 in view.

1. On both phones, open 'See bills' > 'Ganesh Patil' (S1/26-27/0001).
2. Phone A: tap 'Cancel this bill', then double-tap 'Cancel bill' quickly.
3. Phone B, still showing the old screen with the button: tap 'Cancel this bill' > 'Cancel bill'.
4. On either phone, check Stock > 'Phone A15' (In stock and Recent movements), 'Money' Today, and Customers > 'Ganesh Patil'.

**Expected:** Phone A shows 'Cancelled' after one reversal. Phone B shows no error and refreshes to 'Cancelled'. The bill is reversed exactly once. Phone A15 'In stock' is 4 (not 5), with exactly one 'Bill cancelled +1' movement. Money Today: 'Cash in' ₹0 and 'UPI and card in' ₹0 (not -₹18,400 / -₹21,850). Ganesh Patil is at ₹0 (not -₹8,000).

**Automated:** supabase/tests/sales.test.sql (cancelling again does nothing; stock is returned only once)

### BL-17 Cancel with no internet: clear message, nothing changes, retry cancels once
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Fresh demo data. Owner signed in with Shop 1 in view, S1/26-27/0001 already open on the 'Bill' screen.

1. Turn on airplane mode.
2. Tap 'Cancel this bill' > 'Cancel bill'.
3. Read the message under the bill.
4. Turn off airplane mode and wait for the connection to return.
5. Tap 'Cancel this bill' > 'Cancel bill' again.
6. Check Stock > 'Phone A15'.

**Expected:** Offline: red text 'No internet connection. Tap save again. It will not be saved twice.' The bill is not marked 'Cancelled', and the buttons stay. Online retry: the red text goes away and the bill shows 'Cancelled'. Phone A15 'In stock' for Shop 1 is 4, with one 'Bill cancelled' movement. The failed attempt did nothing.

**Automated:** supabase/tests/sales.test.sql (cancelling again does nothing); offline message manual

### BL-18 No one can delete a bill; cancelled bills stay with their number
**Who:** both · **Priority:** P1 · **Kind:** security  
**Before you start:** At least one cancelled bill exists (for example after BL-11) and one normal bill.

1. As owner 9000000001 / demo-shop-1, open 'See bills'. Long-press a row, swipe it left and right, and look for any delete or trash action.
2. Open a bill and a cancelled bill and look for any delete option.
3. Repeat as staff 9000000002 / demo-shop-1.

**Expected:** There is no 'Delete' or similar option anywhere, for either role. The only action that changes a bill is the owner's 'Cancel this bill' on a bill that is not yet cancelled. Cancelled bills stay in the list with 'Cancelled' and their original invoice number.

**Automated:** supabase/tests/access_and_home.test.sql (bills cannot be deleted)

### BL-19 Invoice numbers: one sequence per shop per financial year; cancel does not free a number
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Fresh demo data (Shop 1 last number 0001, Shop 2 none). The current financial year shows as 26-27 until 31 March 2027.

1. As staff 9000000002 / demo-shop-1: 'New bill' > 'Add by name' > 'Neckband' (₹499) > 'Rest' next to Cash > 'Save bill'. Note the number.
2. As owner 9000000001 / demo-shop-1, Shop 1: 'See bills', open that Neckband bill, then 'Cancel this bill' > 'Cancel bill'.
3. As staff: 'New bill' > 'Earphones' (₹449) > tap 'GST invoice' > 'Rest' next to Cash > 'Save bill'. Note the number.
4. As owner, switch to 'Shop 2': 'New bill' > 'Phone stand' > 'Rest' next to Cash > 'Save bill'. Note the number.
5. Owner: switch to 'All shops' and open 'See bills'.

**Expected:** Numbers in order: S1/26-27/0002 (Neckband, 'Includes GST ₹76.12'), then S1/26-27/0003 (Earphones GST invoice, 'Includes GST ₹68.50'), then S2/26-27/0001. A cancelled number is never reused, and simple bills and GST invoices share one series per shop. The list, newest first: 'Walk-in customer' 'S2/26-27/0001, <today>, Shop 2' ₹649 | 'Walk-in customer' 'S1/26-27/0003, <today>, Shop 1' ₹449 | 'Walk-in customer' 'Cancelled, S1/26-27/0002, <today>, Shop 1' ₹499 in red | 'Ganesh Patil' 'S1/26-27/0001, <today>, Shop 1' ₹48,250. Every number follows the form <shop code>/26-27/<4 digits> and is no longer than 16 characters.

**Automated:** supabase/tests/sales.test.sql (the first number, within 16 characters; numbers run in sequence; each shop has its own numbers)

### BL-20 A refused sale does not use up an invoice number (no gaps)
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Fresh demo data. Phone A signed in as staff 9000000002, phone B as owner 9000000001 with Shop 1 in view (password demo-shop-1).

1. Phone A: 'New bill' > 'Add by name' > type 350000000001004 > tap Phone A15. Tap 'Rest' next to Cash. Do not save yet.
2. Phone B: the same IMEI, 'Rest' next to Cash, 'Save bill'. Note the number.
3. Phone A: tap 'Save bill' and read the message.
4. Phone A: tap the phone line, tap 'Remove', then add 'Earphones' with 'Add by name'. Tap 'Rest' next to Cash, then 'Save bill'. Note the number.
5. Either phone: open 'See bills'.

**Expected:** Phone B saves S1/26-27/0002. Phone A's first save shows red 'Not in stock any more, so nothing was saved: Phone A15 350000000001004', and no bill is made. Phone A's second save gets S1/26-27/0003. Shop 1's numbers run 0001, 0002, 0003 with no gap, and there is exactly one bill with IMEI 350000000001004.

**Automated:** supabase/tests/sales.test.sql (nothing is saved after a refusal; the same IMEI cannot be sold twice; the first number is 0001 after refusals)

### BL-21 Lost connection while saving a bill: it appears once in the Bills list
**Who:** both · **Priority:** P1 · **Kind:** negative  
**Before you start:** Demo data with Neckband in stock in Shop 1 (demo: 5). Note the latest Shop 1 number in 'See bills'.

1. As staff 9000000002 / demo-shop-1: 'New bill' > 'Add by name' > 'Neckband' > 'Rest' next to Cash.
2. Tap 'Save bill' and immediately turn on airplane mode. If saving is too quick, turn on airplane mode first and then tap 'Save bill'.
3. Read the message above the total.
4. Turn off airplane mode and tap 'Save bill' again.
5. Close, then open 'See bills'. Check Stock > 'Neckband'.

**Expected:** Offline: red 'No internet connection. Tap save again. It will not be saved twice.' The second tap shows 'Bill saved' with the next number. The Bills list has exactly one new Neckband bill (₹499) and no gap in numbers. Neckband 'In stock' for Shop 1 drops by 1 only (5 to 4).

**Automated:** supabase/tests/sales.test.sql (sending it twice answers the same; and saves it once)

### BL-22 New financial year restarts numbers at 0001 per shop
**Who:** both · **Priority:** P2 · **Kind:** data  
**Before you start:** Can only be run on or after 1 April 2027 (India time). Never change clocks on the live database.

1. On the first trading day on or after 1 April 2027, make a walk-in bill in Shop 1 (for example 'Earphones', 'Rest' next to Cash, 'Save bill').
2. As owner, make one in Shop 2.
3. Open 'See bills' in 'All shops'.

**Expected:** The first bills are S1/27-28/0001 and S2/27-28/0001. Earlier bills keep their 26-27 numbers. The financial year follows India time (April to March).

**Automated:** manual

### BL-23 Cancel after the customer paid part of the due later: the payment becomes a credit
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Fresh demo data loaded today. Owner 9000000001 / demo-shop-1 with Shop 1 in view.

1. 'Customers' > 'Ganesh Patil' (₹8,000) > 'Take payment'. In 'Amount received', type 3,000; leave 'Cash'. Tap 'Save payment'.
2. Check that Ganesh Patil now shows ₹5,000.
3. 'Home' > 'See bills' > 'Ganesh Patil' > 'Cancel this bill' > 'Cancel bill'.
4. Open 'Customers' > 'Ganesh Patil'. Check 'Money' (Today) and Home 'Customers owe you'.

**Expected:** After cancelling, Ganesh Patil shows 'No pending amount' and -₹3,000: the shop now owes him the ₹3,000 he paid later. History shows 'S1/26-27/0001' with 'Cancelled, ...' and still lists 'Payment, Cash' '− ₹3,000'. Money Today: 'Cash in' ₹3,000 and 'UPI and card in' ₹0. Home 'Customers owe you' ₹54,300, '13 customers'. Note for the owner: a cancel does not record handing the ₹3,000 back. Taking the phone back with Return items instead (RT-01) lowers the udhaar first and records the money paid back.

**Automated:** manual (supabase/tests/sales.test.sql covers only the bill's own due)

### BL-24 Bill and WhatsApp 'Pending' show what the bill left unpaid at sale, not today's balance
**Who:** both · **Priority:** P2 · **Kind:** data  
**Before you start:** Fresh demo data. Do not press send in WhatsApp (demo number).

1. As staff 9000000002 / demo-shop-1: 'Customers' > 'Ganesh Patil' > 'Take payment'. Tap 'Full amount (₹8,000)', then 'Save payment'.
2. Check Ganesh Patil shows 'No pending amount' ₹0.
3. In his 'History', tap 'S1/26-27/0001'.
4. Tap 'Send on WhatsApp', read the text, then return without sending.

**Expected:** The bill still shows 'Pending' ₹8,000 in red, and the WhatsApp text still says 'Pending: ₹8,000'. This is by design: it is what was left unpaid when the bill was made. The customer's balance (₹0) is on the customer screen. Agree with the owner before go-live whether staff may send such a bill after it is paid.

**Automated:** manual

### BL-25 Marathi: Bills list, bill, cancel dialog and WhatsApp text
**Who:** both · **Priority:** P2 · **Kind:** localization  
**Before you start:** Fresh demo data; owner 9000000001 / demo-shop-1 with Shop 1 in view. Optional: BL-05 done, for a GST invoice.

1. On Home, tap 'EN / मराठी' at the top right to switch to Marathi.
2. Tap 'बिले पहा'. Read the list, then open 'Ganesh Patil'.
3. Tap 'हे बिल रद्द करा', read the dialog, and tap 'बिल ठेवा'.
4. Tap 'WhatsApp वर पाठवा', read the text, and return without sending.
5. Optional: open S1/26-27/0002 (GST invoice), tap 'WhatsApp वर पाठवा', and read the text.
6. Go back to Home and tap 'EN / मराठी' again.

**Expected:** List title 'बिले', 'मागे' at the top right. Row 'Ganesh Patil' with 'S1/26-27/0001, 31 डिसें 2026' (today's date with the Marathi month). Bill title 'बिल'; line '<date>, Shop 1, Ganesh Patil, साधे बिल'; 'एकूण' with 'यात GST ₹7,360.16'; 'उधार' ₹8,000; button 'WhatsApp वर पाठवा'. Dialog: 'हे बिल रद्द करायचे?' / 'स्टॉक परत येईल आणि पैसे परत दिल्याची नोंद होईल.' / 'बिल ठेवा' / 'बिल रद्द करा'. WhatsApp: *Demo Mobiles*, Shop 1 | बिल S1/26-27/0001 | <date in Marathi> | (blank line) | Phone A15, 6 GB, 128 GB, blue × 1: ₹48,250 | (blank line) | *एकूण: ₹48,250* | यात GST ₹7,360.16 | उधार: ₹8,000 | (blank line) | धन्यवाद. The GST invoice uses 'GST इनव्हॉइस' on screen; its text has 'टॅक्स इनव्हॉइस S1/26-27/0002', 'GST आधी: ₹41,355.10', 'CGST: ₹3,721.95' and '*एकूण: ₹48,799*'. A walk-in shows 'नाव नसलेला ग्राहक' and a cancelled bill shows 'रद्द'. Shop, product and invoice numbers stay as saved. Switching back returns everything to English.

**Automated:** packages/shared/src/shared.test.ts (WhatsApp bill text in Marathi; Marathi dates); screens manual

### BL-26 No internet when opening the Bills list or a bill
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** App open and online on Home. Bills not opened yet in this session (restart the app first).

1. Turn on airplane mode, then tap 'See bills'.
2. Tap 'Try again' while still offline.
3. Turn off airplane mode and tap 'Try again'.
4. Turn on airplane mode again and open a bill you have not opened yet in this session (make a second bill first if needed). As owner, look for 'Cancel this bill'.
5. Turn off airplane mode and tap 'Try again'.

**Expected:** In place of the list: 'No internet connection' / 'Check the Wi-Fi or mobile data, then try again.' with a 'Try again' button. Offline 'Try again' shows the same message, and the app does not freeze or crash. Online, 'Try again' loads the list. On a bill that was never loaded, the same offline message shows in place of the bill, with no 'Send on WhatsApp' and no 'Cancel this bill'. 'Try again' online loads it. A list or bill already opened in this session stays on screen while offline.

**Automated:** manual

### BL-27 Back navigation: Home, Bills, Bill and Customer, with no leave prompts
**Who:** both · **Priority:** P3 · **Kind:** functional  
**Before you start:** Demo data. Any login.

1. Home > 'See bills' > open a bill.
2. Press Android back, then Android back again.
3. Repeat with the 'Back' button at the top right instead.
4. 'Customers' > 'Ganesh Patil' > tap 'S1/26-27/0001' in 'History' > press Android back.

**Expected:** Bill goes back to Bills, and Bills goes back to Home. 'Back' at the top right does the same. A bill opened from the customer's history goes back to the 'Ganesh Patil' screen. No 'Leave without saving?' prompt appears on Bills or Bill, because nothing there can be lost.

**Automated:** manual

### BL-28 Larger text, safe areas and tap targets on Bills and Bill
**Who:** both · **Priority:** P2 · **Kind:** accessibility  
**Before you start:** Android: Settings > Display > set Font size and Display size to the largest. Test on a phone with a notch or gesture navigation if available. Owner login, so the cancel button shows.

1. Open 'See bills' in English, then in Marathi.
2. Open 'Ganesh Patil' and scroll to the bottom.
3. Tap 'Cancel this bill' to see the dialog, then tap 'Keep bill'.
4. Put Font size and Display size back to normal.

**Expected:** Text grows. Row titles and small text wrap onto more lines instead of being cut off. Amounts (₹48,250, ₹8,000) stay whole and never overlap the text. 'Back' stays easy to tap (at least 48 dp). 'Send on WhatsApp', 'Cancel this bill' / 'हे बिल रद्द करा' wrap inside their buttons, which stay at least 56 dp tall. The screen scrolls to reach the last button. Nothing hides under the status bar, the notch or the gesture bar. The dialog text is readable and its buttons can be tapped.

**Automated:** manual

### BL-29 TalkBack reads the Bills list and bill sensibly
**Who:** both · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** Android TalkBack on. Demo data.

1. Open 'See bills' and swipe through the rows.
2. Open a bill and swipe through every item.
3. As owner, tap 'Cancel this bill' > 'Cancel bill' and listen. Do this only on demo data.

**Expected:** Each list row is read as one button with name, number, date and amount (for example 'Ganesh Patil, S1/26-27/0001, <today>, ₹48,250'). 'Bills' and 'Bill' are read as headings. While loading, TalkBack says 'Loading'. Each bill row is read as one item. 'Send on WhatsApp' and 'Cancel this bill' are read as buttons, and while cancelling the button is announced as busy.

**Automated:** manual

### BL-30 Dark mode on Bills and Bill
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Android dark theme on. Demo data with one cancelled bill and one bill with pending (for example after BL-19).

1. Open 'See bills', then a normal bill, then the cancelled bill.
2. As owner, open the 'Cancel this bill' dialog and tap 'Keep bill'.
3. Switch the phone back to light theme and look again.

**Expected:** Dark: dark navy background and light text, all readable. 'Cancelled', red amounts and 'Pending' show in light red, always with words. 'Send on WhatsApp' is orange with dark text. 'Cancel this bill' and 'Back' are light blue. The dialog is readable. Light: white background, dark text, darker red for owed and cancelled, blue outline buttons. Nothing is invisible in either mode.

**Automated:** manual

### BL-31 WhatsApp missing or cannot open
**Who:** both · **Priority:** P3 · **Kind:** negative  
**Before you start:** A test phone with WhatsApp uninstalled or disabled (Settings > Apps > WhatsApp > Disable).

1. Open any bill that is not cancelled and tap 'Send on WhatsApp'.
2. Return to the app.
3. Make a new bill with a team member's number in 'Customer mobile' and tap 'Save, WhatsApp'.

**Expected:** The app does not crash. Usually the wa.me page opens in the browser and offers WhatsApp. If no app can open the link, red 'WhatsApp could not be opened' appears under the button; it clears on the next tap. The new bill is saved anyway ('Bill saved' with its number), and 'Send on WhatsApp' is there to try again later.

**Automated:** manual

### BL-32 The WhatsApp bill heading uses the business name from 'Business & shops'
**Who:** owner · **Priority:** P3 · **Kind:** functional  
**Before you start:** Demo data. Owner 9000000001 / demo-shop-1. Restore the name afterwards.

1. Tap the shop name > 'Business & shops'. Change 'Business name' to Demo Mobiles Pune and tap 'Save business'.
2. Go to 'See bills' > 'Ganesh Patil' > 'Send on WhatsApp'. Read the first line, then return without sending.
3. Set 'Business name' back to Demo Mobiles and tap 'Save business'.

**Expected:** 'Saved' appears after each save. The first line of the text reads '*Demo Mobiles Pune*, Shop 1'. The message is written when you tap, so older bills also show the new name. After restoring, it reads '*Demo Mobiles*, Shop 1' again.

**Automated:** manual

### BL-33 Cancel is refused once the customer has paid towards the bill
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Signed in as owner. A new ₹300 bill made today for one customer: ₹100 cash and ₹200 pending. That customer owes nothing else in this shop.

1. Open the customer and use Take payment for ₹100 cash.
2. Open the bill and tap "Cancel this bill", then confirm.
3. Tap "Return items" on the same bill and take everything back.

**Expected:** Step 2: red "The customer has paid towards this bill since, so it cannot be cancelled. Use Return items, which pays the money back." The bill, stock and the customer's ₹100 balance do not change. Step 3: choose Cash to pay back. The credit note for ₹300 takes the ₹100 still owed off the balance and pays ₹200 back (the ₹100 at the counter and the ₹100 paid later); the balance is ₹0, never below.

**Automated:** supabase/tests/cancel.test.sql ('part paid since: cancel is refused')

## RT Returns and credit notes

### RT-01 Owner takes back the demo phone: the udhaar comes down first, the rest is paid back in cash
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Builder reloaded the demo data today (npm run db:reset). Owner 9000000001 / demo-shop-1 with Shop 1 in view. Demo bill S1/26-27/0001: Ganesh Patil, Phone A15 ₹48,250 (₹18,400 cash, ₹21,850 UPI, ₹8,000 pending). Its phone has IMEI 1 350000000001010 and IMEI 2 350000000001011. Below, <today> is today's date as the app shows it.

1. Home > See bills > tap 'Ganesh Patil' (S1/26-27/0001).
2. Tap 'Return items'.
3. Tap the row 'Phone A15, 6 GB, 128 GB, blue × 1' to tick it.
4. In 'IMEI of the phone brought back', type 350000000001010.
5. Under 'Why is it coming back?', tap 'Not wanted'. Leave 'Pay back by' on Cash.
6. Tap 'Save, pay back ₹40,250'. In the question, tap 'Save return'.

**Expected:** Return items shows the title 'Return items' and 'Bill S1/26-27/0001, Ganesh Patil' under it, with 'Close' at the top right. After typing the IMEI: '✓ Same phone as on the bill'. The money part: 'Value of items returned' ₹48,250 with 'Includes GST ₹7,360.16'; 'Taken off what they owe' '− ₹8,000' with 'Still owes after this: ₹0'; 'To pay back' ₹40,250; 'Pay back by' Cash / UPI / Card with Cash chosen; 'These go back into stock.'. The question reads 'Save this return?' / '₹40,250 goes back to the customer by Cash. A credit note is made. It cannot be undone.' with 'Check again' and 'Save return'. After saving, the screen 'Return saved' opens with 'Credit note S1/26-27/C0001' under the title and a large line 'Give ₹40,250 in cash to the customer'. Below: 'Credit note S1/26-27/C0001' / '<today>, Shop 1, Ganesh Patil'; 'Against bill S1/26-27/0001, <today>' with 'Reason: Not wanted' (tap opens the bill); 'Phone A15, 6 GB, 128 GB, blue × 1' with 'IMEI 350000000001010, HSN 8517' and ₹48,250; 'Before GST' ₹40,889.84; 'CGST' ₹3,680.08; 'SGST' ₹3,680.08; 'Total returned' ₹48,250; 'Taken off what they owe' '− ₹8,000'; 'Paid back, Cash' ₹40,250. Buttons: orange 'Send on WhatsApp' and 'Done'. No cost or profit anywhere.

**Automated:** supabase/tests/returns.test.sql (money, GST, stock, numbers); packages/shared/src/shared.test.ts ('returns: ...')

### RT-02 After the phone return, every screen agrees: bill, customer, stock, Home and Money
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** RT-01 done on demo data reloaded today, and nothing else sold, paid or returned today. Owner, Shop 1.

1. On 'Return saved', tap 'Done'. Look at the bill.
2. Customers > Ganesh Patil.
3. Stock > search 'Phone A15' > open it.
4. Home.
5. Money > Today.

**Expected:** Bill: under '<today>, Shop 1, Ganesh Patil, Simple bill' a grey (not red) 'All returned'. The line shows 'Returned: 1'. The 'Total' row is unchanged (₹48,250, 'Includes GST ₹7,360.16'): the bill itself never changes. The red 'Pending' line is gone. A 'Returns' list has 'Credit note S1/26-27/C0001' with '<today>, ₹8,000 taken off pending, ₹40,250 paid back' and '− ₹48,250'; tapping it opens the credit note. There is no 'Return items' (nothing is left) and no 'Cancel this bill' (something came back). 'Send on WhatsApp' is still there. Ganesh Patil: 'No pending amount', ₹0. History has 'Return S1/26-27/C0001' with '<today>, Phone A15, 6 GB, 128 GB, blue, ₹8,000 taken off pending' and '− ₹48,250'; tapping it opens the bill. Stock: Phone A15 'In stock' 4 for Shop 1, 'IMEIs in stock' lists 350000000001010 again, and 'Recent movements' has 'Customer return' '<today>, Shop 1' '+1'. Home: 'Sold today' still ₹48,250 with the same bar (it is about today's bills); 'Customers owe you' ₹54,300 / '13 customers'; a new row 'Returns today' / '1 credit note' / '− ₹48,250' in normal colour (not red), which opens Bills. Money Today: 'Sold' ₹48,250 / '1 bill'; 'Returns' / '1 credit note, ₹40,250 paid back' / '− ₹48,250'; 'Cash in' -₹21,850 (₹18,400 taken, ₹40,250 given back); 'UPI and card in' ₹21,850.

**Automated:** supabase/tests/returns.test.sql (stock, dues, home_numbers, money_summary, customer_ledger)

### RT-03 Staff take back one accessory: it all comes off the udhaar, nothing is paid back
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data reloaded today. Staff 9000000002 / demo-shop-1 (Shop 1). Ganesh Patil owes ₹8,000; Back cover A15 (₹399) has 3 in stock in Shop 1. Ganesh's mobile number is in supabase/seed.sql; do not write it here and do not press send in WhatsApp.

1. Home > New bill. Add by name 'back cover' and tap 'Back cover A15'. Tap its line, set How many? to 2, tap 'Save changes'.
2. In 'Customer mobile', type Ganesh Patil's number. In Cash, type 798. Tap 'Save, WhatsApp', and come back from WhatsApp without sending. Close.
3. Home > See bills > the new bill (S1/26-27/0002) > 'Return items'.
4. Tap 'Save return' straight away.
5. Tap 'One more' once, then 'Faulty'.
6. Tap 'Save return', then 'Save return' in the question.

**Expected:** The bill shows 'Return items' for staff, because it has an accessory and is from today. Return items lists 'Back cover A15 × 2' with '₹399 each, 2 can come back' and a How many? box at 0 with 'One less' / 'One more'. Step 4: red 'Choose at least one item' above the button, and nothing is saved. After step 5: 'Value of items returned' ₹399 with 'Includes GST ₹60.86'; 'Taken off what they owe' '− ₹399' with 'Still owes after this: ₹7,601'; 'No money to pay back'; the button reads 'Save return'. The question: '₹399 is taken off what the customer owes. A credit note is made. It cannot be undone.'. 'Return saved' shows 'Credit note S1/26-27/C0001' with no 'Give …' line. 'Before GST' ₹338.14, 'CGST' ₹30.43, 'SGST' ₹30.43, 'Total returned' ₹399, 'Taken off what they owe' '− ₹399', no 'Paid back' row. Afterwards: Ganesh Patil owes ₹7,601; Back cover A15 is 2 in Shop 1 (3, minus 2 sold, plus 1 back) with a 'Customer return' +1 movement; the bill shows 'Part returned', 'Returned: 1', and still offers 'Return items' for the cover left.

**Automated:** supabase/tests/returns.test.sql ('staff take back a cover: its own number, all off the due')

### RT-04 What staff cannot take back: phones, and bills older than 7 days
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Demo data. Staff 9000000002 (Shop 1). For step 3 the builder moves one accessory bill (for example the RT-03 bill) 8 days back on the local database only: update sales set sold_at = now() - interval '8 days' where invoice_number = 'S1/26-27/0002'.

1. Home > See bills > 'Ganesh Patil' (S1/26-27/0001, the phone bill).
2. Make a bill with Phone A15 (any IMEI in stock) and 1 Phone stand for a walk-in, paid in cash. Open it from See bills and tap 'Return items'.
3. Open the bill the builder moved 8 days back.

**Expected:** Step 1: no 'Return items' button. Grey text: 'Only the owner can take back phones, or items from bills older than 7 days'. No 'Cancel this bill'. Step 2: the phone row is greyed, cannot be ticked, and shows the same text in place of its price; the Phone stand line can be counted and returned as usual. There is no 'Everything' button, because only one line is open to staff. Step 3: no 'Return items', with the same grey text. The owner sees 'Return items' on all three bills.

**Automated:** supabase/tests/returns.test.sql (ask_owner for staff on phones and on day 8); packages/shared/src/shared.test.ts ('returns: who may take items back, and when a bill can be cancelled')

### RT-05 A phone comes back only with its own IMEI; either IMEI of a dual-SIM phone works
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Demo data reloaded today, the demo phone not yet returned. Owner, Shop 1.

1. See bills > 'Ganesh Patil' (S1/26-27/0001) > 'Return items'. Tick the Phone A15 row and tap 'Faulty'.
2. Tap 'Save, pay back ₹40,250' with the IMEI box empty.
3. Type 350000000001002 (another phone, still in stock).
4. Tap 'Save, pay back ₹40,250'.
5. Replace it with 350000000001011 (IMEI 2 of the phone sold).
6. Tap 'Close', then 'Stay'. Tap 'Close' again, then 'Leave'.

**Expected:** Step 2: red 'Scan or type the IMEI of the phone brought back' under the IMEI box and above the button; no question appears. Step 3: red 'This is not the phone on this bill' under the box. Step 4: the same text above the button, and nothing is saved. Step 5: '✓ Same phone as on the bill' and the red text goes away. Step 6: 'Leave without saving?' / 'What you entered here will be lost.' with 'Stay' and 'Leave'; Stay keeps everything, Leave returns to the bill, which is unchanged (no credit note).

**Automated:** supabase/tests/returns.test.sql (imei_mismatch; either SIM slot)

### RT-06 Walk-in return: the whole amount is paid back by the way chosen
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data. Owner, Shop 1. Note Money > Today 'UPI and card in' before starting.

1. Home > New bill. Add 'Phone stand' (₹649). Leave Customer mobile empty, type 649 in Cash, tap 'Save bill'. Close.
2. See bills > the new 'Walk-in customer' bill > 'Return items'.
3. Tap 'One more', then 'Wrong item'. Under 'Pay back by', tap 'UPI'.
4. Tap 'Save, pay back ₹649', then 'Save return'.
5. Money > Today.

**Expected:** Return items subtitle: 'Bill S1/26-27/000N, Walk-in customer'. No 'Taken off what they owe' row (a walk-in owes nothing). 'Value of items returned' ₹649 with 'Includes GST ₹99'; 'To pay back' ₹649. The question says '₹649 goes back to the customer by UPI. …'. 'Return saved' shows the large line 'Send ₹649 by UPI to the customer'. Body: '<today>, Shop 1, Walk-in customer'; 'Before GST' ₹550, 'CGST' ₹49.50, 'SGST' ₹49.50, 'Total returned' ₹649, 'Paid back, UPI' ₹649. Money Today: 'UPI and card in' is ₹649 lower than before; a 'Returns' row shows the credit note with '₹649 paid back'. Phone stand stock in Shop 1 is back where it was before the sale.

**Automated:** supabase/tests/returns.test.sql (walk-in refund; payment has no customer)

### RT-07 Returned in two steps, the GST given back adds up exactly to the bill's
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Demo data reloaded today: Back cover A15 has 3 in stock in Shop 1. Owner, Shop 1.

1. New bill: 3 × Back cover A15, walk-in, Cash 1197, 'Save bill'. Its bill shows 'Includes GST ₹182.60'.
2. See bills > that bill > 'Return items'. Set How many? to 1, 'Faulty', 'Save, pay back ₹399' > 'Save return'. Note the CGST. 'Done'.
3. 'Return items' again. The line now says '₹399 each, 2 can come back'. Type 5 in How many?, and look at the line.
4. Tap 'One more' until it stops, choose 'Faulty', 'Save, pay back ₹798' > 'Save return'. Note the CGST. 'Done'.

**Expected:** First credit note S1/26-27/C0001: 'Includes GST' on the return screen ₹60.88; CGST ₹30.44, SGST ₹30.44, 'Before GST' ₹338.12. Step 3: red 'Only 2 can come back' under the box, and 'Save' shows 'Only 2 can come back (Back cover A15)'. Step 4: 'One more' stops at 2. Second credit note S1/26-27/C0002: 'Includes GST' ₹121.72; CGST ₹60.86, SGST ₹60.86, 'Before GST' ₹676.28. Together: GST ₹60.88 + ₹121.72 = ₹182.60, exactly the bill's. The bill then shows 'All returned', 'Returned: 3', two credit notes under 'Returns', and no 'Return items'.

**Automated:** packages/shared/src/shared.test.ts ('returns: however a line comes back, the parts add up to the bill line'); supabase/tests/returns.test.sql (3044, 3043, 3043)

### RT-08 Cancel only in the bill's own month and never after a return; Return items instead
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data. Owner. A bill with a credit note (RT-03 or RT-06 done) and a bill from today with none (the demo bill before RT-01). For step 3, the builder moves an accessory bill into last month on the local database only: update sales set sold_at = date_trunc('month', now()) - interval '2 days' where invoice_number = '<that bill>'.

1. Open the bill from today with no credit note.
2. Open the bill with a credit note.
3. Open the bill moved into last month.

**Expected:** Step 1: 'Return items' and 'Cancel this bill' both show. Step 2: no 'Cancel this bill'; 'Return items' shows only if something is left. Step 3: no 'Cancel this bill' (a month already reported for GST is put right with a credit note), but 'Return items' shows. Staff never see 'Cancel this bill'.

**Automated:** supabase/tests/returns.test.sql (has_returns, use_return); packages/shared/src/shared.test.ts (billActions)

### RT-09 Find a bill by number, mobile, IMEI or credit note number
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data with RT-01 done (credit note S1/26-27/C0001 on S1/26-27/0001) and at least one other bill. Owner, Shop 1.

1. Home > See bills. In 'Bill number, mobile or IMEI', type 0001.
2. Clear it and type the last 5 digits of Ganesh Patil's mobile number.
3. Type C0001.
4. Type 350000000001010 and tap the bill found. Tap 'Return items' if shown.
5. Type zzz. Then clear the box.
6. Tap 'Scan IMEI' and point the camera at a phone box IMEI barcode of a phone sold today (on a real phone).

**Expected:** Step 1: only bills whose number ends in 0001. Step 2: Ganesh Patil's bills. Step 3: S1/26-27/0001, because its credit note matches. Step 4: one bill, S1/26-27/0001, now marked 'All returned' in the small text. Step 5: 'No bill found'; clearing shows the newest bills again. Step 6 (a phone not yet returned): the bill it was sold on opens by itself, and 'Return items' opens with that phone already ticked and its IMEI filled in. Rows with returns say 'Part returned' or 'All returned' in grey; only 'Cancelled' is red.

**Automated:** supabase/tests/returns.test.sql (find_bills)

### RT-10 Credit note on WhatsApp: GSTIN, tax split, what came off the udhaar and what was paid back
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** RT-01 done. WhatsApp installed. The demo customers' numbers are made up and may belong to real people: do NOT press send. Lines below are separated by |.

1. See bills > S1/26-27/0001 > under 'Returns' tap 'Credit note S1/26-27/C0001'.
2. Tap 'Send on WhatsApp'. Read the text, then come back without sending.

**Expected:** WhatsApp opens the chat with Ganesh Patil's number (91 in front) and this text, unsent: *Demo Mobiles*, Shop 1 | GSTIN: 27AAAAA0000A1Z5 | Credit note S1/26-27/C0001 | <today> | Against bill S1/26-27/0001, <today> | (blank line) | Phone A15, 6 GB, 128 GB, blue × 1: ₹48,250 | IMEI 350000000001010 | HSN 8517 | (blank line) | Before GST: ₹40,889.84 | CGST: ₹3,680.08 | SGST: ₹3,680.08 | *Total returned: ₹48,250* | Taken off your pending amount: ₹8,000 | Paid back, Cash: ₹40,250 | (blank line) | Thank you. The GSTIN and the tax split show even though the bill was a simple bill (GST rules ask for them on every credit note). For a walk-in (RT-06) WhatsApp opens its chat picker instead.

**Automated:** packages/shared/src/shared.test.ts ('WhatsApp credit note text')

### RT-11 Lost connection while saving a return: it is saved once
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Demo data with an accessory bill from today that can still be returned (for example RT-06's bill before its return). Owner, Shop 1.

1. Open the bill > 'Return items'. Choose 1 piece and a reason.
2. Turn on airplane mode. Tap the save button, then 'Save return'.
3. Try to change the count or the reason.
4. Turn airplane mode off. Tap the save button again.
5. Check the bill and the item's stock.

**Expected:** Step 2: red 'No internet connection. Tap save again. It will not be saved twice.' Step 3: nothing can be changed; the form is faded until the save goes through. Step 4: 'Return saved' with the next credit note number, without asking again. The bill lists exactly one new credit note, the item's stock went up by 1 only, and there is no gap in the credit note numbers.

**Automated:** supabase/tests/returns.test.sql (the same return sent twice is saved once)

### RT-12 Staff never see cost or profit on returns
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** RT-03 done. Phone A15's owner-only cost is ₹43,000 and Back cover A15's is ₹200 in the demo data.

1. As staff, open the RT-03 bill, its 'Return items' screen, and its credit note.
2. Tap 'Send on WhatsApp' on the credit note and read the text (do not send).

**Expected:** Only selling prices, GST and totals appear. ₹43,000, ₹200, the word 'cost' and any profit never appear on any of these screens or in the WhatsApp text.

**Automated:** supabase/tests/returns.test.sql (no cost in credit notes; staff limited to their shop)

### RT-13 Returns in Marathi, dark mode, larger text and TalkBack
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Demo data with RT-01 done and an accessory bill that can still be returned. Android dark theme on and the font size at its largest for part of the run.

1. Change the language to मराठी. Open the accessory bill > 'वस्तू परत घ्या'.
2. Choose 1 piece and 'खराब'. Look at the money part and the button.
3. Open credit note S1/26-27/C0001.
4. Turn TalkBack on and move through Return items.

**Expected:** Marathi: title 'वस्तू परत घ्या', 'काय परत येत आहे?', 'प्रत्येकी ₹…, N परत घेता येतील', reasons 'खराब / नको आहे / चुकीची वस्तू / इतर', 'परत द्यायचे', 'कसे परत देणार' with 'रोख / UPI / कार्ड', button 'नोंदवा, ₹… परत द्या' (or 'परत नोंदवा'). The credit note title 'क्रेडिट नोट', 'परत दिले, रोख'. Home: 'आज परत आलेल्या वस्तू' / '1 क्रेडिट नोट'. Dark mode: everything readable, the tick box and chosen options visible, the hand-over box readable. Larger text: rows and the four reasons wrap, nothing is cut off, buttons stay at least 48 dp. TalkBack: the phone row is read as a checkbox (checked or not, and disabled for staff with the reason), the reasons as radio buttons, the count boxes as 'Back cover A15, How many?'.

**Automated:** manual

### RT-14 Leaving Return items asks only when something was chosen
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Demo data with a bill that can be returned.

1. Open 'Return items' and tap 'Close' without choosing anything.
2. Open it again, choose 1 piece, and press Android back.
3. Tap 'Stay', then save the return. On 'Return saved', press Android back.

**Expected:** Step 1: goes straight back to the bill. Step 2: 'Leave without saving?' with 'Stay' and 'Leave'. Step 3: after saving there is no question; back returns to the bill, which now lists the credit note (the Return items screen is not in between).

**Automated:** manual

## AS Add stock, purchase costs, vendor bills and bill photos

### AS-01 Owner saves a GST vendor bill with a new vendor, a new phone (dual and single SIM) and a new accessory: the approved design bill
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data freshly reloaded by the builder. Signed in as owner 9000000001 / demo-shop-1. On Home, tap the shop name at the top and choose 'Shop 1'. Home shows 'You owe vendors' ₹1,18,202, 3 vendors.

1. On Home tap 'Add stock'. Check the header and the default choices.
2. Tap the 'Vendor' box (it reads 'Choose vendor'). In 'Search or type a new name' type Sample Distributors, then tap 'Add new vendor'.
3. On 'Add new vendor' leave 'Mobile number (optional)' and 'GSTIN (optional)' empty and tap 'Use this vendor'.
4. Type SD-1042 in 'Bill number'. Leave 'Bill date' as today and 'GST bill' selected.
5. Tap 'Scan first item'. In 'Or type a name or code' type Nova 5G, then tap 'Add new item'.
6. On 'New item' tap 'Phone'. Type 8/128 GB, Black in 'Colour, size or memory (optional)' and 15899 in 'Selling price, with GST'.
7. Tap 'Scan IMEIs'. In 'Or type the IMEI' type 350000000002002 and tap 'Add'. Type 350000000002010 and tap 'Add'. Type 350000000002028 and tap 'Add'. Tap 'This phone has one IMEI', then 'Done'.
8. Type 11500 in 'Cost of one piece, before GST'. Leave 'GST rate' at 18%. Type 8517 in 'HSN code (optional)'. Tap 'Add to list'.
9. Tap 'Scan next item', type Silicone cover, tap 'Add new item'. Keep 'Accessory'. Selling price 299, 'How many?' 10, cost 90, 'Tell me when stock falls to (optional)' 5. Tap 'Add to list'.
10. In '3. Payment' type 10000 in 'Paid now' and choose 'UPI'.
11. Tap 'Save stock', then 'Done'.
12. Check Home, the Stock tab (open Nova 5G and Silicone cover) and the Money tab.

**Expected:** Step 1: title 'Add stock', subtitle 'Shop 1', 'Which shop?' with Shop 1 selected, 'From a vendor' selected, '1. Vendor bill' with Bill date today (for example '31 Dec 2026'), 'GST bill' selected, 'Bill photo' with 'Take photo' and 'From gallery', '2. Items' showing 'Nothing added yet'. Step 2: 'No vendor with this name yet' shows and 'Add new vendor' turns orange. Step 3: 'Vendor name' was already filled with 'Sample Distributors', and the Vendor box now shows it. Step 7: the list shows the newest phone first: 'Phone 2' 350000000002028 above 'Phone 1' 350000000002002 and 350000000002010. The item screen then shows '2 pieces' with both phones' IMEIs. Items list: 'Nova 5G, 8/128 GB, Black' with '2 × ₹11,500' and '₹23,000'; 'Silicone cover' with '10 × ₹90, 10 labels to print' and '₹900'. Payment: 'Total with GST ₹4,302' ₹28,202. Cash / UPI / Bank appear once Paid now has an amount. 'Left to pay' ₹18,202 is in red. Save: the button reads 'Saving' with a spinner, then 'Stock saved' shows '12 pieces' and '10 labels to print. Make them now, or later from the item in Stock.' with no cost line. Home: 'You owe vendors' ₹1,36,404, 4 vendors. Stock: Nova 5G has code P-0002, price ₹15,899, 2 in Shop 1, 'IMEIs in stock' lists all three IMEIs, 'Recent movements' shows 'Purchase', 'Last cost' ₹11,500. Silicone cover has code A-0011, Barcode '—' with 'App code, we print the label', 10 in Shop 1. Money (Today): 'Paid to vendors' ₹10,000, and 'Vendors you owe' lists Sample Distributors at ₹18,202 in red.

**Automated:** supabase/tests/add_stock.test.sql (the bill is saved; total and GST match the design; dues; payment; new products get codes); packages/shared/src/shared.test.ts (vendor bill totals match the approved design)

### AS-02 Owner: GST bill vs Without GST on an existing accessory, with paise in the totals, and the stock and last cost update
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data freshly reloaded. Owner signed in, Home on Shop 1. Before you start: in Stock, Fast charger 25 W (A-0001) is 'out of stock' in Shop 1 with Last cost ₹125, and Home 'Running low' shows 6 items.

1. Tap 'Add stock'. Tap 'Choose vendor' and choose 'Demo Vendor 1'. Type DV1-900 in 'Bill number'.
2. Tap 'Scan first item', type fast charger, tap 'Fast charger 25 W' (hint 'A-0001').
3. Set 'How many?' to 6 (type it, or tap '+' five times). Type 130 in 'Cost of one piece, before GST'. Tap 'Add to list'.
4. Read the Items row and '3. Payment'.
5. Tap 'Without GST'. Read Payment again. Tap the Fast charger row, read the cost label, then tap 'Back'.
6. Leave 'Paid now' empty. Tap 'Save stock', then 'Done'.
7. Check Home, Stock > Fast charger 25 W, and Money > Demo Vendor 1.

**Expected:** Items row: 'Fast charger 25 W', '6 × ₹130, 6 labels to print', ₹780. With 'GST bill': 'Total with GST ₹140.40' ₹920.40, and 'Left to pay' ₹920.40 in red. After 'Without GST': the line reads 'Total' ₹780, 'Left to pay' ₹780, and the item screen's cost label reads 'Cost of one piece' with no 'before GST'. Saved: '6 pieces' and '6 labels to print. Make them now, or later from the item in Stock.' Home: 'You owe vendors' up by exactly ₹780 (₹1,18,982 on fresh data). 'Running low' drops to 5 items. Stock: Shop 1 shows 6 and is no longer marked low, 'Last cost' ₹130, and 'Purchase' is in 'Recent movements'. Demo Vendor 1 owes ₹72,780, and 'History' shows bill DV1-900 for ₹780.

**Automated:** packages/shared/src/shared.test.ts (vendor bill totals with and without GST); supabase/tests/add_stock.test.sql (latest cost is kept; stock went up)

### AS-03 GST is rounded on each phone, and the phone and server totals match
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data freshly reloaded. Owner signed in, Home on Shop 1. Demo Vendor 3 owes ₹15,000.

1. Tap 'Add stock' and choose vendor 'Demo Vendor 3'. Type R-1 in 'Bill number'. Keep 'GST bill'.
2. Tap 'Scan first item', type a15, tap 'Phone A15'.
3. Tap 'Scan IMEIs'. Type 350000000002036 and tap 'Add', then tap 'This phone has one IMEI'. Type 350000000002044 and tap 'Add'. Tap 'Done'.
4. Type 10000.03 in 'Cost of one piece, before GST'. Tap 'Add to list'.
5. Read '3. Payment'. Tap 'Save stock', then 'Done'.
6. Open Money > 'Vendors you owe' > Demo Vendor 3 > History, and tap bill R-1.

**Expected:** Items row: 'Phone A15, 6 GB, 128 GB, blue', '2 × ₹10,000.03', ₹20,000.06. Payment: 'Total with GST ₹3,600.02' ₹23,600.08. That is ₹1,800.01 GST on each phone, rounded per phone, not ₹3,600.01 for the pair. The save succeeds; the server works the total out again and would save nothing if it differed. The vendor bill screen shows the same line and 'Total with GST ₹3,600.02' ₹23,600.08. Demo Vendor 3 now owes ₹38,600.08.

**Automated:** packages/shared/src/shared.test.ts (vendor bill totals); supabase/tests/add_stock.test.sql (a different total is refused)

### AS-04 New accessory with a maker's barcode: no labels, 5% GST rounding, and found by its barcode next time
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data freshly reloaded. Owner signed in, Home on Shop 1.

1. Tap 'Add stock', choose 'Demo Vendor 2', and type DV2-501 in 'Bill number'.
2. Tap 'Scan first item'. In 'Or type a name or code' type 8901234567894 and press the keyboard's search key. (Or scan the barcode on any product box that is not in the app yet.)
3. Tap 'Add new item'.
4. Type Charger 20 W as the name and 999 as the selling price. Set 'How many?' to 3 and the cost to 33.33. Choose 'GST rate' 5%. Tap 'Add to list'.
5. Read the Items row and Payment. Tap 'Save stock'.
6. On 'Stock saved' tap 'Add more stock', tap 'Scan first item', type 8901234567894 and press search.

**Expected:** After step 2 the notice reads '8901234567894. This code is new. Add the item once, and next time it will be found.' and 'Add new item' turns orange. The New item screen shows 'Barcode 8901234567894' and not 'No barcode on the pack…'. Items row: 'Charger 20 W', '3 × ₹33.33', ₹99.99, with no 'labels to print'. Payment: 'Total with GST ₹5' ₹104.99. 'Stock saved' shows '3 pieces' and no labels line. In step 6 the item screen for 'Charger 20 W' opens straight away. Stock shows Charger 20 W with Barcode 8901234567894 and a new A- code (A-0011 if no other accessory was added since the reload).

**Automated:** supabase/tests/add_stock.test.sql (a maker's barcode needs no label; a scanned barcode finds the product); packages/shared/src/shared.test.ts (3 × 33.33 at 5%)

### AS-05 Staff add a vendor bill without any cost: the bill waits for the owner
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data freshly reloaded. Signed in as staff 9000000002 / demo-shop-1 (Shop 1). In Stock, Phone A15 shows 3 and USB-C cable 1 m shows 1 (running low).

1. On Home tap 'Add stock'. Check the header and the fields.
2. Tap 'Choose vendor' and choose 'Demo Vendor 2'. Type DV2-77 in 'Bill number'.
3. Tap 'Scan first item', type a15, tap 'Phone A15'. Tap 'Scan IMEIs'. Type 350000000002051 and tap 'Add', type 350000000002069 and tap 'Add', type 350000000002077 and tap 'Add'. Tap 'Done'.
4. Check the item screen, then tap 'Add to list'.
5. Tap 'Scan next item', type usb, tap 'USB-C cable 1 m'. Set 'How many?' to 5. Tap 'Add to list'.
6. Check the Items list and below it. Tap 'Save stock', then 'Done'.
7. Open the Stock tab: Phone A15 and USB-C cable 1 m.

**Expected:** Subtitle 'Shop 1'. There is no 'Which shop?' and no 'GST bill' / 'Without GST' choice. 'Bill photo' buttons are shown. The item screen has no cost field. Items: 'Phone A15, 6 GB, 128 GB, blue' with '2 pieces', and 'USB-C cable 1 m' with '5 pieces, 5 labels to print'. Neither row shows an amount. Below the list it reads 'The owner fills in the cost later.' and there is no Payment part. No ₹ amount appears anywhere in the flow. 'Stock saved' shows '7 pieces', '5 labels to print. Make them now, or later from the item in Stock.' and 'The owner fills in the cost later.' Stock: Phone A15 shows 5 in Shop 1, with the three new IMEIs listed. USB-C cable 1 m shows 6 and is no longer low. There is no 'Last cost' row.

**Automated:** supabase/tests/add_stock.test.sql (staff can add stock; staff: stock is there straight away; staff: still no cost; staff: no vendor payments)

### AS-06 Owner fills in the cost of the staff bill on 'Cost not entered' (GST bill, part payment)
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** AS-05 is done: staff bill DV2-77 is waiting with no photo. Owner signed in, Home on Shop 1. Note the 'You owe vendors' amount. Demo Vendor 2 owes ₹31,202.

1. Pull Home down to refresh. Tap the 'Cost not entered' row.
2. Check the list, then tap 'Demo Vendor 2'.
3. Check the screen. Type 42500 in the Phone A15 cost and 150 in the USB-C cable 1 m cost.
4. Type 50000 in 'Paid now' and choose 'Bank'.
5. Tap 'Save cost'.
6. Go back to Home. Open Money > Demo Vendor 2 > History > DV2-77, then Stock > Phone A15 and USB-C cable 1 m.

**Expected:** The Home row reads 'Cost not entered', 'Tap to fill it in', '1 bill'. The list is titled 'Cost not entered', with row 'Demo Vendor 2', hint 'DV2-77, <today>, Shop 1', value '7 pieces'. The screen is titled 'Demo Vendor 2' with subtitle 'DV2-77, <today>'. It shows 'No photo of this bill yet' with 'Take photo' and 'From gallery', and 'GST bill' is selected. 'Phone A15, 6 GB, 128 GB, blue' shows '2 pieces' and 'USB-C cable 1 m' shows '5 pieces', each with 'Cost of one piece, before GST'. Payment appears only once both costs are filled: 'Total with GST ₹15,435' ₹1,01,185, and 'Left to pay' ₹51,185 in red. Save cost returns to the list, which reads 'Every bill has its cost'. The Home row is gone and 'You owe vendors' is up by exactly ₹51,185. Demo Vendor 2 owes ₹82,387. DV2-77 now appears in History and opens with '2 × ₹42,500' ₹85,000, '5 × ₹150' ₹750, and 'Total with GST ₹15,435' ₹1,01,185. Money 'Paid to vendors' is up by ₹50,000. Stock 'Last cost': Phone A15 ₹42,500, USB-C cable 1 m ₹150.

**Automated:** supabase/tests/add_stock.test.sql (owner: one bill is waiting for its cost; owner fills in the cost); supabase/tests/vendors.test.sql (only costed bills show)

### AS-07 Cost not entered: every cost must be filled, Paid now cannot be more than the total, and the GST switch works
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Staff 9000000002 added a vendor bill from Demo Vendor 3, bill DV3-12, with 2 × Earphones and 1 × Neckband. Owner signed in and has opened it from Home > 'Cost not entered'.

1. Leave both costs empty and tap 'Save cost'.
2. Type abc as the Earphones cost and tap 'Save cost'.
3. Type 225 for Earphones and 250 for Neckband. Read Payment.
4. Type 999 in 'Paid now' and tap 'Save cost'.
5. Tap 'Without GST'. Read the cost labels and Payment.
6. Tap 'Back' without saving, then open the bill again from the list.

**Expected:** Steps 1 and 2: 'Enter an amount in rupees' shows under each empty or bad cost. There is no Payment part and nothing is saved. Step 3: 'Total with GST ₹126' ₹826. Step 4: 'This is more than the total' shows under 'Paid now', and Save cost does nothing (the screen stays open and the bill stays waiting). Step 5: the labels read 'Cost of one piece', and the total line reads 'Total' ₹700. The 999 is still flagged. Step 6: the bill is still in 'Cost not entered', and the cost boxes are empty again.

**Automated:** supabase/tests/add_stock.test.sql (every item needs a cost; paying more than the bill is refused)

### AS-08 Cost entry is saved once after a lost connection or a double tap
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Staff added a vendor bill from Demo Vendor 1, bill DV1-31, with 3 × Car charger. Owner signed in. Note Demo Vendor 1's balance.

1. From Home > 'Cost not entered' open the Demo Vendor 1 bill. Type 300 as the cost and leave 'Paid now' empty.
2. Turn on airplane mode and tap 'Save cost'.
3. Turn off airplane mode. Tap 'Save cost' twice quickly.
4. Open Money > Demo Vendor 1.

**Expected:** Offline: 'No internet connection. Tap save again. It will not be saved twice.' shows in red above the button, and the entries stay. Online: the button shows 'Saving' with a spinner and ignores the second tap, then the screen closes and the bill leaves the list. Demo Vendor 1's balance goes up by exactly ₹1,062 once (3 × ₹300 plus ₹162 GST), never twice.

**Automated:** supabase/tests/add_stock.test.sql (the cost is entered once)

### AS-09 Owner adds 'Already in shop' stock without a cost, then fills it in later
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data freshly reloaded. Owner signed in, Home on Shop 1. Tempered glass A15 (A-0003) shows 2 in Shop 1, Last cost ₹175.

1. Tap 'Add stock', then 'Already in shop'. Check what is shown.
2. Tap 'Scan first item', type tempered, tap 'Tempered glass A15'. Set 'How many?' to 4. Check the cost label, leave it empty, and tap 'Add to list'.
3. Tap 'Save stock', then 'Done'.
4. On Home tap 'Cost not entered' and open the 'Already in shop' row.
5. Type 180 and tap 'Save cost'.
6. Open Stock > Tempered glass A15. Then repeat steps 1 to 3 with 1 piece and the cost 180 filled in.

**Expected:** Step 1: 'For stock you had before using this app. No vendor bill is needed.' There is no Vendor, Bill number, Bill date, GST choice or Bill photo, and the heading reads 'Items' with no number. Step 2: the label reads 'Cost of one piece (optional)'. The row shows '4 pieces, 4 labels to print' and there is no Payment part. Saved: '4 pieces', '4 labels to print. Make them now, or later from the item in Stock.' and 'Cost not entered'. The list row reads 'Already in shop', hint '<today>, Shop 1', '4 pieces'. The screen is titled 'Already in shop' with no photo section, no GST choice, a 'Cost of one piece' label and no Payment. Save cost closes it, and the vendor amounts do not change. Stock: Shop 1 shows 6 (no longer low), 'Opening stock' is in 'Recent movements', and 'Last cost' is ₹180. In the repeat with a cost, 'Stock saved' has no 'Cost not entered' line and nothing new waits in the list.

**Automated:** supabase/tests/add_stock.test.sql (opening stock needs no vendor)

### AS-10 Staff add 'Already in shop' stock: it counts at once and waits for the owner's cost
**Who:** staff · **Priority:** P2 · **Kind:** functional  
**Before you start:** Staff 9000000002 signed in. OTG adapter shows 20 in Shop 1.

1. Tap 'Add stock', then 'Already in shop'.
2. Add 2 × OTG adapter (there is no cost field) and tap 'Add to list'.
3. Tap 'Save stock' and check the saved screen. Tap 'Done' and open Stock > OTG adapter.
4. Sign in as owner 9000000001 and open Home > 'Cost not entered'.

**Expected:** Saved: '2 pieces', '2 labels to print. Make them now, or later from the item in Stock.' and 'The owner fills in the cost later.' Stock shows OTG adapter at 22 in Shop 1 straight away. The owner's list shows a row 'Already in shop', '<today>, Shop 1', '2 pieces'.

**Automated:** supabase/tests/add_stock.test.sql (opening stock needs no vendor; staff: stock is there straight away)

### AS-11 'Save stock' is blocked until there is a shop, a vendor and an item, with a clear message each time
**Who:** both · **Priority:** P1 · **Kind:** negative  
**Before you start:** Owner signed in. On Home, tap the shop name and choose 'All shops'.

1. Tap 'Add stock'. Check 'Which shop?' and the subtitle. Tap 'Save stock'.
2. Choose 'Shop 1' in 'Which shop?'.
3. Choose vendor 'Demo Vendor 1'.
4. Add 1 × Earphones with cost 225 (do not save).
5. Tap 'Close', then 'Leave'. Sign in as staff 9000000002, open 'Add stock' and tap 'Save stock' on the empty form. Then tap 'Already in shop' and tap 'Save stock' again.

**Expected:** No message shows before the first tap on 'Save stock'. Step 1: neither shop is selected and there is no subtitle. 'Choose the shop' shows in red above the button. Step 2: the message changes to 'Choose the vendor'. Step 3: it changes to 'Add at least one item'. Step 4: the message disappears. Nothing is saved before that point. Staff: 'Choose the vendor', then 'Add at least one item' for 'Already in shop', where no vendor is needed.

**Automated:** supabase/tests/add_stock.test.sql (an empty bill is refused; a vendor is needed)

### AS-12 Add new vendor checks the name, the mobile number and the GSTIN format
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Signed in (owner or staff). 'Add stock' open with 'From a vendor' selected.

1. Tap 'Choose vendor'. Leave the search empty and tap 'Add new vendor'. Check the fields, then tap 'Use this vendor'.
2. Type Trial Traders in 'Vendor name'. Type 12345 in 'Mobile number (optional)'. Tap 'Use this vendor'.
3. Clear the mobile number. In 'GSTIN (optional)' type 27abcde 1234f1z. Tap 'Use this vendor'.
4. Add 5 to the end of the GSTIN, then try to type one more character.
5. Tap 'Use this vendor'.
6. Open 'Choose vendor' > 'Add new vendor' again and tap 'Back'.

**Expected:** The mobile field shows '+91' in front. Step 1: 'Fill this in' shows under 'Vendor name'. Step 2: 'Enter a 10-digit mobile number' shows under the mobile field. Step 3: the GSTIN shows as '27ABCDE1234F1Z' (capitals, no space) with 'A GSTIN has 15 letters and numbers'. Step 4: it reads '27ABCDE1234F1Z5' and takes no 16th character. Each error goes away once fixed. Step 5: back on Add stock, the Vendor box shows 'Trial Traders'. Step 6: 'Back' returns to the 'Choose vendor' list without changing the vendor.

**Automated:** packages/shared/src/shared.test.ts (codes and GSTIN; mobile numbers are cleaned up)

### AS-13 A vendor name can be used only once (capitals ignored): nothing is saved
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Demo data freshly reloaded. Owner signed in, Home on Shop 1. Earphones shows 4 in Shop 1.

1. Open 'Add stock' > 'Choose vendor' and type demo vendor 1.
2. Tap 'Add new vendor', then 'Use this vendor'.
3. Add 1 × Earphones with cost 225. Tap 'Save stock'.
4. Tap the Vendor box, choose 'Demo Vendor 1' from the list, and tap 'Save stock'.

**Expected:** Step 1: the list still shows 'Demo Vendor 1', and 'Add new vendor' stays outlined rather than orange. Step 3: 'There is already a vendor with this name. Choose it from the list.' shows in red. No vendor is added and Earphones stays at 4. Step 4: 'Stock saved', '1 piece'. Earphones shows 5, and Demo Vendor 1 owes ₹265.50 more.

**Automated:** supabase/tests/add_stock.test.sql (a vendor name is used once; nothing is saved after a refusal)

### AS-14 A bill number can be used only once per vendor
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Demo data freshly reloaded: Demo Vendor 1 already has bill V-1. Owner signed in, Home on Shop 1.

1. Open 'Add stock'. Choose 'Demo Vendor 1' and type V-1 as 'Bill number'. Add 1 × Earphones with cost 225. Tap 'Save stock'.
2. Change 'Bill number' to V-1A and tap 'Save stock'.
3. Tap 'Add more stock'. Choose 'Demo Vendor 2', type V-1, add 1 × Earphones with cost 225, and save.
4. Tap 'Add more stock'. Choose 'Demo Vendor 3', leave 'Bill number' empty, add 1 × Earphones, and save. Repeat once more.

**Expected:** Step 1: 'This bill number was already added for this vendor' shows in red, and nothing is saved (Earphones count and Demo Vendor 1's balance do not change). Step 2: saved. Step 3: saved, because the rule is per vendor. Step 4: both saves work, because a blank bill number is allowed more than once.

**Automated:** supabase/tests/add_stock.test.sql (a bill number is used once per vendor)

### AS-15 Bill date: past dates only, and a future date is refused
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Owner signed in, Home on Shop 1.

1. Open 'Add stock' and tap the 'Bill date' box. Try to pick tomorrow.
2. Pick the date 3 days ago.
3. Choose 'Demo Vendor 3', type DV3-D1, add 1 × Neckband with cost 250, and save.
4. Open Money > Demo Vendor 3 > History > DV3-D1.
5. Close the app. In Android settings, turn off automatic date and set the phone one day ahead. Open 'Add stock', choose 'Demo Vendor 3', type DV3-D2, add 1 × Neckband with cost 250, and save. Afterwards, turn automatic date back on.

**Expected:** Step 1: the picker does not allow any day after today. Step 2: the box shows the chosen day, for example '28 Dec 2026'. Step 4: the History row and the bill's subtitle show 'DV3-D1, <that date>'. Step 5: the Bill date shows the phone's tomorrow, and saving shows 'The bill date cannot be in the future' in red. Nothing is saved.

**Automated:** supabase/tests/add_stock.test.sql (a future bill date is refused)

### AS-16 'Which item?' finds products by words in any order or by our code, and shows 'No item found'
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data freshly reloaded. Signed in. 'Add stock' open; tap 'Scan first item'.

1. Leave 'Or type a name or code' empty and look at the list.
2. Type blue a15.
3. Replace it with a-0003.
4. Replace it with A15.
5. Replace it with xyz.

**Expected:** Step 1: every product is listed by name, from 'Back cover A15' to 'USB-C cable 1 m'. Each row has its variant and code as the hint, for example 'Phone A15' with '6 GB, 128 GB, blue, P-0001'. Step 2: only 'Phone A15'. Step 3: only 'Tempered glass A15'. Step 4: 'Back cover A15', 'Phone A15' and 'Tempered glass A15'. Step 5: 'No item found'. 'Add new item' is always at the bottom.

**Automated:** supabase/tests/add_stock.test.sql (typed words find the product in any order; our own code finds the product)

### AS-17 An IMEI entered on 'Which item?' is kept until the phone model is chosen
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data freshly reloaded. Signed in. 'Add stock' open (vendor bill); tap 'Scan first item'.

1. Type 350000000002085 in 'Or type a name or code' and press the keyboard's search key. (Or scan that IMEI from a phone box.)
2. Clear the box and type a15.
3. Tap 'Phone A15'. Check the item screen, then tap 'Scan IMEIs'.
4. Tap 'Back' twice to return to Add stock without adding. Tap 'Scan first item', type 350000000002085 again, and press search. Then tap 'Add new item'.
5. Go back to 'Which item?'. Type 350000000001004 and press search.
6. Clear the box, type 490154203237519 (the last digit is wrong) and press search. Do not add it.

**Expected:** Step 1: 'IMEI scanned. Now choose the phone, or add it as a new item.' and 'Add new item' turns orange. Step 2: only 'Phone A15' is listed, because accessories are hidden while an IMEI is held. Step 3: the item screen 'Phone A15, 6 GB, 128 GB, blue' shows '1 piece' with IMEI 350000000002085. 'Scan IMEIs' shows 'Phone 1' and the 'This phone has one IMEI' button, ready for IMEI 2. Step 4: 'New item' opens with 'Phone' selected and the IMEI already listed. Step 5: 'This IMEI is already in the app' in red, and the IMEI is not kept. Step 6: the app does not treat it as an IMEI. It shows '490154203237519. This code is new. Add the item once, and next time it will be found.' Testers should watch for this with mistyped IMEIs.

**Automated:** packages/shared/src/shared.test.ts (IMEI check digit); supabase/tests/add_stock.test.sql (an IMEI already in stock is refused)

### AS-18 'Scan IMEIs' refuses bad, repeated and already-saved IMEIs
**Who:** both · **Priority:** P1 · **Kind:** negative  
**Before you start:** Demo data freshly reloaded. 'Add stock' open; 'Phone A15' chosen from 'Which item?'; on the item screen tap 'Scan IMEIs'.

1. Type 35000000000214 (14 digits) and tap 'Add'.
2. Type 490154203237519 and tap 'Add'.
3. Type 350000000002143 and tap 'Add'. Type 350000000002143 again and tap 'Add'.
4. Type 350000000001004 and tap 'Add'.
5. Type 350000000001002 and tap 'Add'.
6. Point the camera at an ordinary product barcode (EAN) on a box.

**Expected:** Steps 1 and 2: 'That is not an IMEI. Look for the 15-digit number.' Step 3: the first try is added as 'Phone 1' and the box clears. The second shows 'This IMEI is already in the list', and the number stays in the box. Step 4: 'This IMEI is already in the app'. Step 5: 'That is not an IMEI. Look for the 15-digit number.' This is expected with the demo data: only 350000000001004 has a valid check digit. Step 6: the barcode is skipped silently, with no message and nothing added. An IMEI already used for another item on the same bill also shows 'This IMEI is already in the list'.

**Automated:** packages/shared/src/shared.test.ts (IMEI check digit); supabase/tests/add_stock.test.sql (the same IMEI twice in one bill is refused; an IMEI already in stock is refused)

### AS-19 Dual-SIM IMEIs pair up, 'This phone has one IMEI' closes a phone, and 'Remove' works
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data freshly reloaded. Owner signed in, Home on Shop 1. 'Add stock' with 'Demo Vendor 1', bill DV1-IM. 'Phone A15' chosen; tap 'Scan IMEIs'.

1. Type 350000000002093 and tap 'Add'.
2. Type 350000000002101 and tap 'Add'.
3. Type 350000000002119 and tap 'Add', then tap 'This phone has one IMEI'.
4. Type 350000000002127 and tap 'Add'.
5. Tap 'Remove' next to Phone 2. Tap 'Done'.
6. Type 43000 as the cost and tap 'Add to list'. Save. Open Stock > Phone A15 > 'IMEIs in stock'.

**Expected:** Step 1: 'Phone 1' with one IMEI, and the 'This phone has one IMEI' button shows. Step 2: Phone 1 lists both IMEIs and the button disappears. Step 3: 'Phone 2' is added and the button returns, then disappears again when tapped. Step 4: 'Phone 3' with 350000000002127. The newest phone is always at the top. Step 5: the list shows 'Phone 2' (350000000002127) and 'Phone 1' (350000000002093 and 350000000002101). The item screen shows '2 pieces' with '350000000002093, 350000000002101' and '350000000002127'. Saved: '2 pieces'. Stock: Phone A15 in Shop 1 goes up by 2, and the three IMEIs are listed. 350000000002119 is not listed and can be used again later.

**Automated:** supabase/tests/add_stock.test.sql (dual and single SIM phones are both saved)

### AS-20 Item screen checks: name, selling price, quantity, stock limit, cost and IMEIs
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Owner signed in. 'Add stock' open with 'From a vendor' and 'GST bill'.

1. Tap 'Scan first item' with an empty search, then 'Add new item'. On 'New item' (Accessory) tap 'Add to list'.
2. Type Test cover as the name. Type 0 as the selling price and tap 'Add to list'. Then try abc.
3. Type 199 as the selling price. Clear 'How many?' and tap 'Add to list'. Then type 0. Then type 1 and tap '−' (One less).
4. Type 2.5 in 'Tell me when stock falls to (optional)' and tap 'Add to list'. Then clear it.
5. Type 100.555 as the cost and tap 'Add to list'. Then type 1,250.50.
6. Tap 'Phone' and tap 'Add to list' without scanning.
7. Tap 'Accessory' again and tap 'Add to list'.

**Expected:** Step 1: 'Fill this in' under 'Name', 'Enter an amount in rupees' under 'Selling price, with GST', and 'Enter an amount in rupees' under 'Cost of one piece, before GST'. The screen's title is 'New item' and the hint 'No barcode on the pack. The app makes a code, and you print a label for each piece.' shows. Step 2: 0 and abc both give 'Enter an amount in rupees'. Step 3: empty and 0 give 'Enter a whole number', and '−' never goes below 1. Step 4: 'Enter a whole number', which goes away when cleared, since the field is optional. Step 5: 100.555 is refused with 'Enter an amount in rupees' (at most 2 decimals), and 1,250.50 is accepted. Step 6: 'Scan the IMEI of every phone'. Step 7: the item is added, and the row shows '1 × ₹1,250.50, 1 label to print' with ₹1,250.50. Errors appear only after the first tap and clear as soon as they are fixed.

**Automated:** packages/shared/src/shared.test.ts (typed rupees become paise)

### AS-21 Change or remove an item before saving; 'Back' from the item screen drops unsaved changes
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Owner signed in. 'Add stock' with 'Demo Vendor 1' and 10 × Earphones at cost 225 in the list. Phone A15 is also in the list with one IMEI, 350000000002135.

1. Tap the Earphones row. Check the buttons. Set 'How many?' to 12 and tap 'Save changes'.
2. Tap the Earphones row, set 15, and tap 'Back'.
3. Tap the Phone A15 row, tap 'Scan IMEIs', add 350000000002150, and tap 'Done'. Then tap 'Back' instead of 'Save changes'.
4. Tap the Earphones row and tap 'Remove'. Then remove Phone A15 the same way.

**Expected:** Step 1: the screen shows 'Save changes' and 'Remove' rather than 'Add to list'. The row becomes '12 × ₹225' ₹2,700. Step 2: no question is asked, and the row stays at 12. Step 3: the Phone A15 row still shows '1 × ₹…', because the scanned IMEI was dropped. Step 4: each row disappears, the list shows 'Nothing added yet', and the button returns to 'Scan first item'.

**Automated:** manual

### AS-22 The same IMEI saved from two phones at once: the second save is refused whole
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Two phones. Phone A: staff 9000000002 signed in. Phone B: owner 9000000001, Home on Shop 1. Note Neckband's Shop 1 count and Demo Vendor 1's balance.

1. Phone A: 'Add stock', 'Demo Vendor 1', bill DV1-A. Add Phone A15 with IMEI 350000000002135 (tap 'This phone has one IMEI').
2. Phone B: 'Add stock', 'Demo Vendor 1', bill DV1-B. Add Phone A15 with IMEI 350000000002135 at cost 43000, and 2 × Neckband at cost 250.
3. Phone A: tap 'Save stock'.
4. Phone B: tap 'Save stock'.
5. Phone B: open the Phone A15 row > 'Scan IMEIs', tap 'Remove' on that phone, tap 'Done', then 'Remove' the Phone A15 item. Tap 'Save stock'.

**Expected:** Phone A shows 'Stock saved', '1 piece'. Phone B shows 'Already in the app, so nothing was saved: IMEI 350000000002135' in red. None of Phone B's entry is saved: Neckband does not change, no DV1-B bill is created and Demo Vendor 1's balance does not change. After the phone is removed, the save works: '2 pieces', and Neckband goes up by 2.

**Automated:** supabase/tests/add_stock.test.sql (an IMEI already in stock is refused; nothing is saved after a refusal)

### AS-23 'Paid now' checks the amount and offers Cash / UPI / Bank only when something is paid
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Owner signed in, Home on Shop 1. 'Add stock' with 'Demo Vendor 2', bill DV2-P1, and 2 × Phone stand at cost 325 (GST bill).

1. Read Payment.
2. Type 800 in 'Paid now', then tap 'Save stock'.
3. Type abc.
4. Type 767.
5. Clear 'Paid now'.
6. Type 300, choose 'Cash', and save. Open Money (Today) and Demo Vendor 2.

**Expected:** Step 1: 'Total with GST ₹117' ₹767, and 'Left to pay' ₹767 in red. Step 2: 'This is more than the total' shows under the field at once. After tapping save, the same text shows in red above the button and nothing is saved. Step 3: 'Enter an amount in rupees' shows under the field. The message above the button still reads 'This is more than the total', a known wording quirk. Step 4: 'Left to pay' ₹0 in normal colour, and the 'Cash' / 'UPI' / 'Bank' choice shows. Step 5: the choice hides, and 'Left to pay' is back to ₹767. Step 6: saved. Demo Vendor 2's balance is up by ₹467, and 'Paid to vendors' is up by ₹300.

**Automated:** supabase/tests/add_stock.test.sql (paying more than the bill is refused; what is left to pay is owed to the vendor; the payment is recorded)

### AS-24 'Save stock' saves once after a double tap or a lost connection
**Who:** both · **Priority:** P1 · **Kind:** negative  
**Before you start:** Signed in (run once as owner, once as staff). Power bank 10,000 mAh shows 20 in Shop 1. 'Add stock' with 'Demo Vendor 3', bill DV3-R1 (DV3-R2 for the second run), and 3 × Power bank 10,000 mAh (owner: cost 275).

1. Turn on airplane mode and tap 'Save stock'.
2. Turn off airplane mode. Tap 'Save stock' twice quickly.
3. Tap 'Done'. Check Stock > Power bank 10,000 mAh. As owner, also check Demo Vendor 3's balance.
4. Optional, timing-dependent: on a new entry, tap 'Save stock' and turn on airplane mode at once. If an error shows, turn airplane mode off and tap 'Save stock' again, without changing anything.

**Expected:** Step 1: 'No internet connection. Tap save again. It will not be saved twice.' shows in red, and the form keeps everything. Step 2: the button shows 'Saving' with a spinner and ignores the second tap, then 'Stock saved', '3 pieces'. Step 3: Power bank goes up by 3 once (20 to 23), not 6. As owner, Demo Vendor 3 owes ₹973.50 more, once. Step 4: the retry shows 'Stock saved' with the same numbers, and the stock is not doubled. If you changed something before retrying, it shows 'This was already saved, without your last change. Close this and check the stock.'

**Automated:** supabase/tests/add_stock.test.sql (sending it twice answers the same; sending it twice saves it once; a changed entry with the same id is not dropped silently)

### AS-25 Leaving 'Add stock' with unsaved entries asks first; sub-screens and saved entries do not
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in on Android.

1. Open 'Add stock' and tap 'Close' without entering anything.
2. Open 'Add stock'. Tap 'Choose vendor', type Trial Vendor, tap 'Add new vendor', then 'Use this vendor'. Tap 'Close'.
3. Tap 'Stay'. Press the Android back button.
4. Tap 'Leave'. Open 'Add stock' again and tap 'Choose vendor'.
5. Repeat step 3 three more times, starting each time from a fresh form that has only one entry: only a bill number typed; only an item added; only a photo attached.
6. On a started form, open 'Choose vendor', 'Which item?', an item and 'Scan IMEIs', and press Android back on each.
7. Save any entry and, on 'Stock saved', tap 'Close'.

**Expected:** Step 1: Home, with no question. Steps 2 and 3: a dialog titled 'Leave without saving?' with 'What you entered here will be lost.' and the buttons 'Stay' and 'Leave'. 'Stay' keeps everything as it was. Step 4: Home, with nothing saved. The new form is empty, and 'Trial Vendor' is not in the vendor list. Step 5: each form asks the same question. Step 6: back goes one screen at a time with no dialog. Step 7: Home, with no dialog.

**Automated:** manual

### AS-26 'Stock saved' screen: 'Add more stock' starts a fresh entry and keeps the shop and kind
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Owner signed in, Home on Shop 1.

1. Open 'Add stock'. Tap 'Already in shop', add 1 × Car charger with no cost, and save.
2. Read the saved screen and tap 'Add more stock'.
3. Add 1 × Car charger and save. Tap 'Done'.
4. Open Home > 'Cost not entered'.

**Expected:** Saved: '1 piece', '1 label to print. Make them now, or later from the item in Stock.' and 'Cost not entered'. After 'Add more stock' the form is empty ('Nothing added yet', no bill number or photo), with 'Already in shop' and Shop 1 still selected. The second save is a separate entry. 'Done' returns to Home. Car charger is up by 2 in total, and the list shows two 'Already in shop' rows of '1 piece' each.

**Automated:** manual

### AS-27 Owner, several shops: stock goes to the chosen shop, and Home's 'Cost not entered' follows the shop in view
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data freshly reloaded. Owner signed in. A staff bill from Shop 1 is waiting (as in AS-05). OTG adapter: Shop 1 has 20, Shop 2 has 12.

1. On Home choose 'Shop 2' from the shop name. Check whether a 'Cost not entered' row shows.
2. Tap 'Add stock'. Check 'Which shop?' and the subtitle. Tap 'Shop 1', then 'Shop 2' again.
3. Tap 'Already in shop', add 3 × OTG adapter at cost 350, and save.
4. Open Stock (Shop 2 in view), then switch Home to 'Shop 1' and open Stock again.
5. Switch Home to 'Shop 1' and then to 'All shops'. Check the 'Cost not entered' row, and open it.

**Expected:** Step 1: no 'Cost not entered' row while Shop 2 is in view. Step 2: 'Which shop?' has Shop 2 selected and the subtitle reads 'Shop 2'. Switching to Shop 1 changes the subtitle to 'Shop 1'. Step 3: 'Stock saved', '3 pieces', '3 labels to print. Make them now, or later from the item in Stock.' Step 4: Shop 2 shows OTG adapter at 15. In Shop 1 view it shows 20 with 'Shop 2 has 15'. Step 5: on both Shop 1 and All shops the row reads 'Cost not entered', '1 bill', and the list shows the bill with 'Shop 1' in its hint.

**Automated:** supabase/tests/add_stock.test.sql (owner: one bill is waiting for its cost; stock went up)

### AS-28 Staff stay in their own shop and never see purchase cost anywhere in this area
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Staff 9000000002 signed in (Shop 1). At least one staff bill is waiting for its cost.

1. Open 'Add stock' and check the top of the screen.
2. Add any accessory (e.g. 2 × Earphones). Check the item screen, the Items row, the area under Items and the saved screen.
3. On Home, check the rows.
4. Open Stock > Earphones and Stock > Phone A15.
5. Open the Money tab.

**Expected:** There is no 'Which shop?' and the subtitle is always 'Shop 1'. There is no 'GST bill' / 'Without GST' choice, no cost field, and no ₹ amount on item rows. 'The owner fills in the cost later.' shows instead of Payment, and the saved screen has no amounts. Home has no 'Cost not entered' row and no 'You owe vendors'. Stock items show no 'Last cost'. Money has no 'Paid to vendors' and no 'Vendors you owe'. There is no way to open a saved bill photo.

**Automated:** supabase/tests/add_stock.test.sql (staff cannot enter a cost; staff cannot pay a vendor; staff cannot add to another shop); supabase/tests/access_and_home.test.sql (staff: no cost; staff: no vendor bills); supabase/tests/bill_photos.test.sql (staff cannot open bill photos)

### AS-29 Staff opening owner-only purchase screens by address get nothing
**Who:** staff · **Priority:** P2 · **Kind:** security  
**Before you start:** The builder runs the web build ('npm run mobile', then press w). A staff bill is waiting for its cost. As owner in the browser, open Money > a vendor > a bill and copy the address (/purchases/<id>). Then sign out and sign in as staff 9000000002.

1. Go to /purchase-costs in the browser address bar.
2. Go to the copied /purchases/<id> address.
3. Go to /purchase-costs/<id> with the same id.

**Expected:** /purchase-costs shows 'Cost not entered' with 'Every bill has its cost': no bills and no costs, even though a bill is waiting. /purchases/<id> and /purchase-costs/<id> show 'This could not be loaded' and 'Try again. If it keeps happening, tell the shop owner.' with 'Try again'. No item cost, total or photo is shown.

**Automated:** supabase/tests/access_and_home.test.sql (staff: no vendor bills); supabase/tests/add_stock.test.sql (staff cannot fill in the cost)

### AS-30 Bill photo: staff take a photo while adding stock, and the owner opens it behind 'Show bill photo'
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** A printed or handwritten vendor bill to photograph. Staff 9000000002 signed in. The camera has not been refused for the app.

1. Staff: open 'Add stock', choose 'Demo Vendor 1', bill DV1-PH1. Under 'Bill photo' tap 'Take photo'. Allow the camera if asked, photograph the bill, and confirm.
2. Check the 'Bill photo' area. Add 1 × Earphones and tap 'Save stock'.
3. Owner (9000000001): on Home tap 'Cost not entered' and open the Demo Vendor 1 / DV1-PH1 bill.
4. Tap 'Show bill photo'. Then tap 'Hide bill photo'.

**Expected:** Step 2: a small preview with 'Photo added' and 'Remove photo' replaces 'Take photo' / 'From gallery', and the entry saves normally. Staff have no screen where the photo can be opened afterwards. Step 3: only a 'Show bill photo' button shows at first; the picture is not loaded until asked for. Step 4: a spinner, then the full bill photo, readable. Below it, 'Replace photo' with 'Take photo' / 'From gallery', and the button now reads 'Hide bill photo'. Tapping it hides the photo again.

**Automated:** supabase/tests/bill_photos.test.sql (staff can upload a bill photo for their business; the owner can open the business's bill photos; staff cannot open bill photos)

### AS-31 Bill photo from the gallery (large, HEIC or PNG), and 'Remove photo'
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Owner signed in, Home on Shop 1. The phone gallery has a large camera photo (e.g. 50 MP or HEIC) and a PNG screenshot.

1. Open 'Add stock', choose 'Demo Vendor 2', bill DV2-G1. Tap 'From gallery' and pick the PNG screenshot.
2. Tap 'Remove photo'.
3. Tap 'From gallery' and pick the large photo. Add 1 × Earphones at cost 225 and save.
4. Open Money > Demo Vendor 2 > History > DV2-G1 and tap 'Show bill photo'.
5. Save another bill (Demo Vendor 2, DV2-G2): attach a photo, tap 'Remove photo', then save. Open that bill from History.

**Expected:** Each pick shows the preview with 'Photo added'. 'Remove photo' brings back 'Take photo' and 'From gallery'. DV2-G1's photo opens and is readable (it is stored as a JPEG of at most 4 million pixels (about 2000 × 2000)). DV2-G2 shows 'No photo of this bill yet' with 'Take photo' and 'From gallery'.

**Automated:** manual

### AS-32 Camera refused or cancelled: bill photo and scanning still offer a way forward
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** In Android settings, set the app's camera permission (Expo Go during the trial) to 'Don't allow'.

1. Open 'Add stock' and tap 'Take photo'. Refuse the camera if Android asks.
2. Tap 'From gallery' and pick a picture.
3. Tap 'Remove photo'. Allow the camera in settings, tap 'Take photo', and press Android back in the camera without taking a photo.
4. Set camera to 'Don't allow' again. Tap 'Scan first item' and look at the camera area. Then type earph in the search.
5. Allow the camera. On 'Which item?' tap 'Light on', then 'Light off'.

**Expected:** Step 1: 'Allow the camera to photograph bills, or choose from the gallery' shows in red. Step 2: the gallery still works, and the preview shows. Step 3: nothing changes, both buttons stay and no message shows. Step 4: the camera area reads 'Allow the camera to scan codes' with 'Allow camera', or 'Open settings' if Android will not ask again. Typing still finds Earphones. Step 5: the torch turns on and off, and the label switches between 'Light on' and 'Light off'.

**Automated:** manual

### AS-33 A picture the app cannot use shows a clear message
**Who:** both · **Priority:** P3 · **Kind:** negative  
**Before you start:** A damaged image file on the phone, for example a partly downloaded .jpg or a text file renamed to bill.jpg, copied into Downloads.

1. Open 'Add stock' and tap 'From gallery'. Pick the damaged file (use the picker's Files / Browse option if it is not listed).

**Expected:** 'Could not use this picture. Try another.' shows in red under the two buttons. No preview is added, and 'Take photo' / 'From gallery' still work.

**Automated:** manual

### AS-34 Owner adds a photo to a saved bill and replaces it; 'Already in shop' entries have no photo
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data freshly reloaded. Owner signed in. An owner 'Already in shop' entry is waiting for its cost (as in AS-09).

1. Open Money > 'Vendors you owe' > Demo Vendor 1 > History > V-1.
2. Tap 'From gallery' and pick a bill picture.
3. Under 'Replace photo' tap 'Take photo' and photograph a different paper.
4. Tap 'Back', open V-1 again, and tap 'Show bill photo'.
5. Open Home > 'Cost not entered' > the 'Already in shop' row.

**Expected:** Step 1: 'No photo of this bill yet' with 'Take photo' and 'From gallery'. Step 2: the buttons show a spinner, then the photo appears at once and the button reads 'Hide bill photo'. Step 3: the new photo replaces the old one on screen. Step 4: the newest photo is shown. Step 5: no photo text or buttons at all, because opening stock has no vendor bill.

**Automated:** supabase/tests/bill_photos.test.sql (the owner attaches a photo; the owner replaces an unreadable photo; opening stock has no vendor bill to photograph)

### AS-35 Bill photo with no connection: clear messages, and nothing is half-saved
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Owner signed in. A vendor bill with a photo exists (e.g. DV2-G1 from AS-31). Close and reopen the app so no photo link is cached.

1. Open that bill from Money > vendor > History. Turn on airplane mode and tap 'Show bill photo'.
2. On a bill with 'No photo of this bill yet', still offline, tap 'From gallery' and pick a picture.
3. Open 'Add stock' with a vendor, an item and a gallery photo. Still offline, tap 'Save stock'.
4. Turn off airplane mode and tap 'Save stock' again. Open the new bill and tap 'Show bill photo'.

**Expected:** Step 1: 'This could not be loaded' in red. Step 2: 'No internet connection. Tap save again. It will not be saved twice.' shows in red, and the bill still reads 'No photo of this bill yet'. Step 3: the same 'No internet connection…' message, and nothing is saved. Step 4: 'Stock saved'. The bill is saved once and its photo opens.

**Automated:** manual

### AS-36 Vendor bill screen (opened from a vendor's History) shows items, total and photo, read-only
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data reloaded, then AS-01 done. A staff bill is waiting for its cost (as in AS-05, not yet costed). Owner signed in, Home on Shop 1.

1. Open Money > 'Vendors you owe' > Demo Vendor 1 > History, and tap V-1.
2. Go back. Open Sample Distributors > History > SD-1042.
3. Open Demo Vendor 2's History.

**Expected:** V-1: title 'Demo Vendor 1', subtitle 'V-1, <date 7 days before the reload>', 'No photo of this bill yet' with the two buttons, an 'Items' heading with no lines (the demo bill has none), and 'Total' ₹72,000. SD-1042: 'Nova 5G, 8/128 GB, Black' with '2 × ₹11,500' ₹23,000, 'Silicone cover' with '10 × ₹90' ₹900, and 'Total with GST ₹4,302' ₹28,202. Neither screen has a save button or editable fields. The waiting DV2-77 bill is not in Demo Vendor 2's History until its cost is entered.

**Automated:** supabase/tests/vendors.test.sql (only costed bills show, not the one still waiting for its cost; the bill lists its items)

### AS-37 No connection and loading states on the Add stock and cost screens
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Open the app online and wait for Home to load. Then turn on airplane mode without opening the screens below first.

1. Open 'Add stock' > 'Choose vendor'.
2. Go back, tap 'Scan first item', and type a name. Then type 8901234567801 and press search.
3. Go back. Choose 'Phone A15' if it is still listed, or note the message. Tap 'Scan IMEIs', type 350000000002168, and tap 'Add'.
4. Owner only: open Home > 'Cost not entered', a waiting bill, and a vendor bill from Money.
5. Turn off airplane mode and tap 'Try again' where shown.

**Expected:** Choose vendor: 'No internet connection', 'Check the Wi-Fi or mobile data, then try again.' and 'Try again'. Which item?: a red 'No internet connection' under the search box, and the typed code gives the notice 'No internet connection'. Scan IMEIs: 'No internet connection' under the field, and the IMEI is not added. The owner screens show the same full message with 'Try again'. While waiting, a spinner shows (screen readers hear 'Loading'). After 'Try again' online, the content loads.

**Automated:** manual

### AS-38 Add stock, Scan IMEIs and Cost not entered in Marathi
**Who:** both · **Priority:** P2 · **Kind:** localization  
**Before you start:** Owner signed in (repeat the Add stock part as staff). On Home, tap 'EN / मराठी' to switch to Marathi.

1. Tap 'स्टॉक जोडा' and read every label. Tap 'स्टॉक सेव्ह करा' on the empty form.
2. Tap 'विक्रेता निवडा' and read the screen. Choose 'Demo Vendor 1'.
3. Tap 'पहिली वस्तू स्कॅन करा', choose Earphones, and read the item screen. Tap 'यादीत जोडा'.
4. Choose Phone A15, open 'IMEI स्कॅन करा', type 490154203237519 and tap 'जोडा'.
5. Read the payment part (owner). Tap 'बंद करा' and tap 'थांबा'. Save.
6. Owner: open 'खरेदी किंमत बाकी' and a bill on it.

**Expected:** Labels: title 'स्टॉक जोडा'; 'विक्रेत्याकडून' / 'आधीच दुकानात'; '1. विक्रेत्याचे बिल'; 'विक्रेता'; 'बिल नंबर'; 'बिलाची तारीख' with a date like '31 डिसें 2026'; 'GST बिल' / 'GST शिवाय' (owner); 'बिलाचा फोटो' with 'फोटो काढा' / 'गॅलरीतून निवडा'; '2. वस्तू' with 'अजून काही जोडले नाही'. The empty-save error is 'विक्रेता निवडा'. Vendor screen: 'शोधा किंवा नवीन नाव टाका' and 'नवीन विक्रेता जोडा'. Item screen: 'किती?', 'एका वस्तूची खरेदी किंमत, GST आधी' (owner). IMEI error: 'हा IMEI नाही. 15 अंकी नंबर शोधा.' Payment: 'एकूण, GST सह ₹…', 'आता दिले', 'देणे बाकी', 'रोख' / 'UPI' / 'बँक'. Leave dialog: 'सेव्ह न करता बाहेर पडायचे?', 'इथे भरलेली माहिती जाईल.', 'थांबा' / 'बाहेर पडा'. Saved screen: 'स्टॉक सेव्ह झाला', '1 नग', '1 लेबल प्रिंट करायचे. लेबल लॅपटॉपवरून प्रिंट करा.', 'आणखी स्टॉक जोडा', 'झाले'. Cost screens: 'खरेदी किंमत बाकी', 'किंमत सेव्ह करा', 'बिलाचा फोटो दाखवा' / 'बिलाचा फोटो लपवा' or 'या बिलाचा फोटो अजून नाही'. No English is left except product and vendor names, codes, GST, IMEI and UPI.

**Automated:** packages/shared/src/shared.test.ts (counts use one or many); packages/shared/src/text.ts type check (a missing Marathi line fails)

### AS-39 Dark mode on the Add stock, IMEI, cost and vendor bill screens
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Android dark theme on. Signed in as owner (spot-check as staff).

1. Go through 'Add stock' (both kinds), 'Choose vendor', 'Add new vendor', 'Which item?', 'New item', 'Scan IMEIs', 'Stock saved', the leave dialog and the Bill date picker.
2. Open 'Cost not entered', one bill with 'Show bill photo', and a vendor bill from Money.

**Expected:** Dark background with light text everywhere. Selected choices are readable. The orange main button has dark text. Red errors and 'Left to pay' are readable (light red). The camera bar text is white on a dark band. The date picker uses its dark look. The 'Brand and model' placeholder and field borders are visible. The photo preview and the full photo have a visible frame. No white flashes and no invisible text.

**Automated:** manual

### AS-40 Larger text, safe areas and tap sizes on the Add stock and cost screens
**Who:** both · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** Android: Font size at maximum and Display size large. A phone with a notch or gesture bar if available.

1. Open 'Add stock' as owner with a vendor bill, two items and a payment. Scroll the whole screen with the keyboard open and closed.
2. Open 'New item', 'Scan IMEIs' with three phones, 'Stock saved', 'Cost not entered' and a vendor bill.

**Expected:** All text grows. Nothing is cut off or overlaps: 'From a vendor' / 'Already in shop' and 'Take photo' / 'From gallery' wrap inside their buttons. 'Bill number' and 'Bill date' stay usable side by side. The '−' / '+' buttons stay 56 dp. Amounts stay whole on the right while their labels wrap. IMEIs show all 15 digits. Titles may shorten to one line with '…'. The header sits below the status bar or notch, and the footer button sits above the gesture bar and stays reachable with the keyboard up. Close/Back, 'Add', 'Remove', 'Light on' and each choice option are at least 48 dp tall.

**Automated:** manual

### AS-41 TalkBack reads the Add stock screens sensibly and announces errors
**Who:** both · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** TalkBack on. Owner signed in.

1. Open 'Add stock' and move through the screen. Choose a vendor and move to the Vendor box again.
2. Tap 'Save stock' on an empty form.
3. Open an accessory item and a 'Scan IMEIs' screen with two phones.

**Expected:** Headings '1. Vendor bill', '2. Items' and '3. Payment' are read as headings. The Vendor box reads 'Vendor, Choose vendor', then 'Vendor, Demo Vendor 1'. The date box reads 'Bill date, <date>'. Choices are read as radio buttons with their selected state, in groups named 'Which shop?' and 'GST rate'. The save error ('Choose the vendor') and photo messages are announced on their own. '−' / '+' read 'One less' / 'One more'. IMEI remove buttons read 'Remove, Phone 2'. Spinners read 'Loading'.

**Automated:** manual

### AS-42 The same new barcode saved from two phones: the second save is refused
**Who:** both · **Priority:** P3 · **Kind:** negative  
**Before you start:** Two phones: owner on one, staff on the other, both in Shop 1. Barcode 8901234567801 is not in the app.

1. On both phones: 'Add stock', 'Already in shop', 'Scan first item'. Type 8901234567801, press search, and tap 'Add new item'. Name Clash test cable, selling price 199, quantity 1. Tap 'Add to list'.
2. Staff: tap 'Save stock'. Then owner: tap 'Save stock'.
3. Owner: remove the item, tap 'Scan first item', type 8901234567801 and press search.

**Expected:** Staff: 'Stock saved'. Owner: 'Another item already has this barcode' in red, and nothing from that entry is saved. In step 3 the existing 'Clash test cable' item screen opens straight away, so it can be added to the existing product.

**Automated:** manual

### AS-43 Owner switches to 'From a vendor' with items that have no cost: the bill waits on 'Cost not entered'
**Who:** owner · **Priority:** P3 · **Kind:** data  
**Before you start:** Owner signed in, Home on Shop 1.

1. Open 'Add stock' and tap 'Already in shop'. Add 2 × Earphones with the cost left empty.
2. Tap 'From a vendor' and choose 'Demo Vendor 3'. Look at part 3.
3. Tap 'Save stock'. Open Home > 'Cost not entered'.

**Expected:** Part 3 shows the text 'Cost not entered' in place of the Payment section. The save works: '2 pieces', '2 labels to print. Make them now, or later from the item in Stock.', 'Cost not entered'. The list shows a 'Demo Vendor 3' row with '2 pieces', and Demo Vendor 3's balance does not change until the cost is entered.

**Automated:** supabase/tests/add_stock.test.sql (staff can add stock … costMissing; owner fills in the cost)

### AS-44 Cost entered on one phone while the same bill is open on another: it is saved only once
**Who:** owner · **Priority:** P3 · **Kind:** data  
**Before you start:** The owner is signed in on two phones (A and B). A staff bill with 1 × Neckband is waiting. Note the vendor's balance.

1. Open the bill from 'Cost not entered' on both phones.
2. Phone A: type cost 250 and tap 'Save cost'.
3. Phone B: type cost 260 and tap 'Save cost'.
4. Open the vendor's History and the bill.

**Expected:** Phone A closes the screen. Phone B also closes without any message, but its 260 is NOT saved: the bill shows '1 × ₹250' with 'Total with GST ₹45' ₹295. The vendor's balance goes up by ₹295 once.

**Automated:** supabase/tests/add_stock.test.sql (the cost is entered once)

### AS-X01 Add stock: after a save whose answer was lost, changing the entry and saving again is refused, and the stock is added once
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Owner 9000000001, Shop 1, internet on. A second phone (or the builder's Supabase Studio) to see what was saved. Write down Demo Vendor 3's balance (demo ₹15,000) and OTG adapter in Shop 1 (demo 20).

1. Home > Add stock > From a vendor > Vendor: Demo Vendor 3. Bill number: T-201. Keep GST bill.
2. Scan first item > type otg > OTG adapter. Set How many? to 2. In 'Cost of one piece, before GST', type 150. Tap Add to list.
3. Tap Save stock, then switch on airplane mode about half a second later. Repeat with a fresh entry if needed, until the footer shows 'No internet connection. Tap save again. It will not be saved twice.' and the second phone shows the entry was saved.
4. Change Bill number to T-202. Switch airplane mode off. Tap Save stock.
5. Tap Close, then Leave.
6. Check Demo Vendor 3 and Stock > OTG adapter.

**Expected:** Step 4 shows 'This was already saved, without your last change. Close this and check the stock.' and saves nothing new. Close still asks 'Leave without saving?' and 'What you entered here will be lost.', even though the entry was saved; record this wording as a finding. Demo Vendor 3 rises by ₹354 only (₹15,354, not ₹15,708) and History has bill T-201 only, no T-202. OTG adapter goes from 20 to 22, not 24.

**Automated:** supabase/tests/add_stock.test.sql

### AS-X02 'Cost not entered' lists waiting entries from every shop, even when Home shows one shop (confirm with the owner)
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** No other entries waiting for cost. Staff 9000000002 and owner 9000000001 phones, with internet.

1. Staff: Add stock > Already in shop > Scan first item > neckband > Neckband, How many? 1 > Add to list > Save stock > Done.
2. Owner: Add stock > Which shop? Shop 2 > Already in shop > Scan first item > otg > OTG adapter, How many? 2. Leave 'Cost of one piece (optional)' empty > Add to list > Save stock.
3. Owner: in the shop sheet choose Shop 2. On Home, read the 'Cost not entered' row and tap it.
4. Open each entry. Type 200 in 'Cost of one piece' and tap Save cost.
5. After the last one, read the list, then go back to Home.

**Expected:** Owner's Stock saved shows '2 pieces', '2 labels to print. Make them now, or later from the item in Stock.' and 'Cost not entered'. Home on Shop 2 shows 'Cost not entered', '1 bill'. The list behind it shows both entries, titled 'Already in shop': one hinted '<today>, Shop 1' with '1 piece', and one hinted '<today>, Shop 2' with '2 pieces'. The cost screens for these entries have no GST bill switch, no Paid now and no bill photo. After both are saved, the list shows 'Every bill has its cost' and Home has no Cost not entered row. Ask the owner whether the list should follow the shop in view, as the Home count does.

**Automated:** supabase/tests/add_stock.test.sql

### AS-X03 A new phone added by staff without a cost can be sold straight away; the owner costs it afterwards and the totals are right
**Who:** both · **Priority:** P1 · **Kind:** data  
**Before you start:** Staff 9000000002 (Shop 1) and owner 9000000001 (Shop 1 in view). The test IMEIs 359876543219018 and 359876543219026 are not in the app (both pass the IMEI check). Demo Vendor 1 owes ₹72,000 on a fresh demo.

1. Staff: Add stock > From a vendor > Vendor: Demo Vendor 1. Bill number: T-301.
2. Scan first item. In 'Or type a name or code', type 359876543219018 and tap Done on the keyboard. Tap Add new item.
3. Phone is chosen. Name: Phone B25. Colour, size or memory: 4 GB, 64 GB, black. Selling price, with GST: 12999. GST rate: 18%.
4. Tap Scan IMEIs. Tap 'This phone has one IMEI'. Type 359876543219026, tap Add, then tap 'This phone has one IMEI' again. Go back and tap Add to list. Tap Save stock, then Done.
5. Staff: New bill > Add by name > type 359876543219018 > tap the Phone B25 row. Tap Rest next to Cash, then Save bill.
6. Owner: Home > Cost not entered > Demo Vendor 1 (T-301). Keep GST bill. Type 10000 in 'Cost of one piece, before GST'. Leave Paid now empty. Tap Save cost.
7. Owner: check Demo Vendor 1, Home and Stock > Phone B25. Staff: check Stock > Phone B25.

**Expected:** Stock saved shows '2 pieces' and 'The owner fills in the cost later.' The sale goes through before any cost is entered: Includes GST ₹1,982.90, total ₹12,999, with IMEI 359876543219018 on the bill. The cost screen shows Phone B25 once, with '2 pieces', 'Total with GST ₹3,600' and ₹23,600. After Save cost: Demo Vendor 1 shows ₹95,600 with T-301 in History. You owe vendors rises by ₹23,600 and the Cost not entered row disappears. Phone B25 has code P-0002 (or the next free P- code), 1 in Shop 1, 'IMEIs in stock' only 359876543219026, and movements Purchase +1, Purchase +1, Sale −1. The owner sees Last cost ₹10,000; staff see no cost. The staff bill is unchanged at ₹12,999.

**Automated:** supabase/tests/add_stock.test.sql

### AS-X04 Two phones add new own-code accessories at the same moment: each gets its own code
**Who:** both · **Priority:** P3 · **Kind:** data  
**Before you start:** Owner 9000000001 and staff 9000000002 on two phones, both on Shop 1, with internet. Check Stock for the highest A- code so far (A-0010 on a fresh demo).

1. Owner: Add stock > Already in shop > Scan first item. Type Screen guard B25, tap Add new item, and set Selling price, with GST to 199 and How many? to 2. Tap Add to list.
2. Staff: Add stock > Already in shop > Scan first item. Type Cable clip, tap Add new item, and set Selling price, with GST to 49 and How many? to 3. Tap Add to list.
3. Both: tap Save stock at the same moment.
4. Open Stock and search for each new item.

**Expected:** Both saves succeed with no error. The two items get different codes that follow on from the last one (A-0011 and A-0012, in either order; higher if earlier tests added items). Each item screen shows 'App code, we print the label' under Barcode. The Saved screens show '2 labels to print' and '3 labels to print'.

**Automated:** supabase/tests/add_stock.test.sql

## ST Stock tab and item screen

### ST-01 Stock list for one shop (Shop 1): counts, order, price hints and grand total
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data: the builder has just reloaded the demo shop, and no bills or stock entries have been made since. Run ST-01 to ST-20 before any case that changes stock (ST-21 onward), or reload first. Signed in with mobile 9000000001 and password demo-shop-1. The shop name at the top of Home reads 'Shop 1'. If it does not, tap it and pick 'Shop 1' in the 'Shop and login' sheet.

1. Tap the 'Stock' tab.
2. Leave the filter on 'All' and 'Sort' on 'Name'.
3. Read the header and every row from top to bottom, without typing in 'Search name, SKU or IMEI'.

**Expected:** The title reads 'Stock' and the header on the right reads '98 pieces'. There are 11 rows in this order (name, count, grey hint): 'Phone A15, 6 GB, 128 GB, blue' 3 '₹48,250, Shop 2 has 1'; 'Back cover A15' 3 '₹399, Shop 2 has 12'; 'Car charger' 20 '₹599, Shop 2 has 12'; 'Earphones' 4 '₹449, Shop 2 has 12'; 'Fast charger 25 W' 0 '₹249, Shop 2 has 12'; 'Neckband' 5 '₹499, Shop 2 has 12'; 'OTG adapter' 20 '₹699, Shop 2 has 12'; 'Phone stand' 20 '₹649, Shop 2 has 12'; 'Power bank 10,000 mAh' 20 '₹549, Shop 2 has 12'; 'Tempered glass A15' 2 '₹349, Shop 2 has 12'; 'USB-C cable 1 m' 1 '₹299, Shop 2 has 12'. Phones come first, then accessories A to Z. Prices use Indian grouping with no '.00'. No cost or profit appears anywhere on the list.

**Automated:** supabase/tests/stock.test.sql

### ST-02 Low stock and out of stock marking at and below the limit (Shop 1)
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data. Signed in as owner (9000000001, demo-shop-1) with Home on 'Shop 1'. Repeat with staff (9000000002, demo-shop-1). Every demo accessory has a low-stock limit of 5. Phone A15 has no limit.

1. On Home, read the 'Running low' row (hint 'At or below the limit you set').
2. Tap the 'Stock' tab (filter 'All', sort 'Name').
3. Look at the count and the note under it on each row.

**Expected:** Home 'Running low' shows '6 items'. On Stock: 'Fast charger 25 W' shows a red 0 with 'out of stock' in red under it. 'USB-C cable 1 m' (1), 'Tempered glass A15' (2), 'Back cover A15' (3), 'Earphones' (4) and 'Neckband' (5, equal to its limit) show red counts with 'running low' in red. 'Phone A15, 6 GB, 128 GB, blue' (3) is in normal text with no note, because it has no limit. 'Car charger', 'OTG adapter', 'Phone stand' and 'Power bank 10,000 mAh' (20) are normal. That makes exactly 6 red rows, matching Home. Every red count has words beside it. The owner and staff see the same marks.

**Automated:** supabase/tests/stock.test.sql

### ST-03 Owner 'All shops' view adds up both shops and has no other-shop notes
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Fresh demo data. Signed in as owner (9000000001, demo-shop-1).

1. On Home, tap the shop name at the top ('Shop 1').
2. In the 'Shop and login' sheet, tap 'All shops'. The sheet closes and Home reads 'All shops'.
3. Tap the 'Stock' tab and read the header and rows (filter 'All', sort 'Name').

**Expected:** The header reads '219 pieces'. Rows: 'Phone A15, 6 GB, 128 GB, blue' 4 with hint '₹48,250' only; 'Back cover A15' 15; 'Car charger' 32; 'Earphones' 16; 'Fast charger 25 W' 12; 'Neckband' 17; 'OTG adapter' 32; 'Phone stand' 32; 'Power bank 10,000 mAh' 32; 'Tempered glass A15' 14; 'USB-C cable 1 m' 13. No hint contains '... has ...', and only prices are shown. No row is red, because every combined count is above the limit of 5.

**Automated:** supabase/tests/stock.test.sql

### ST-04 Switching the owner to Shop 2 updates the Stock list straight away
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data. Signed in as owner (9000000001, demo-shop-1). The Stock tab has been opened once in Shop 1.

1. Go to Home, tap the shop name, and pick 'Shop 2'.
2. Tap the 'Stock' tab. Do not pull to refresh.
3. Read the header and rows.
4. Go back to Home, switch to 'Shop 1', and return to 'Stock'.

**Expected:** With Shop 2 the header reads '121 pieces'. 'Phone A15, 6 GB, 128 GB, blue' shows 1 with '₹48,250, Shop 1 has 3'. Every accessory shows 12, and none is red. 'Fast charger 25 W' shows only '₹249', because Shop 1 has 0 and a shop with 0 is not named. Other hints: 'USB-C cable 1 m' '₹299, Shop 1 has 1', 'Tempered glass A15' '₹349, Shop 1 has 2', 'Back cover A15' '₹399, Shop 1 has 3', 'Earphones' '₹449, Shop 1 has 4', 'Neckband' '₹499, Shop 1 has 5', 'Car charger' '₹599, Shop 1 has 20'. After switching back, the list again matches ST-01 ('98 pieces'), with no restart and no manual refresh.

**Automated:** supabase/tests/stock.test.sql

### ST-05 Staff see only their own shop's stock and cannot switch shop
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Fresh demo data. Signed in with mobile 9000000002 and password demo-shop-1 (staff, Shop 1).

1. On Home, check the shop name at the top, then tap it.
2. In 'Shop and login', read the list of shops, then tap 'Close'.
3. Tap the 'Stock' tab and read the header, rows and hints.

**Expected:** Home reads 'Shop 1'. The sheet shows 'Demo Staff, Staff' and only 'Shop 1' (with a tick). There is no 'Shop 2' and no 'All shops'. Stock shows '98 pieces' with the same 11 rows, counts and red marks as ST-01 and ST-02. Every hint is the price only (for example '₹48,250' and '₹249'), and no row ever says 'Shop 2 has ...'. No cost appears anywhere.

**Automated:** supabase/tests/stock.test.sql, supabase/tests/access_and_home.test.sql

### ST-06 'All' / 'Phones' / 'Accessories' filter and the pieces total
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1) on 'Shop 1', Stock tab open.

1. Tap 'Phones'.
2. Tap 'Accessories'.
3. Tap 'All'.
4. On Home switch to 'Shop 2', return to Stock, and tap 'Phones'.
5. Sign in as staff (9000000002, demo-shop-1) and repeat steps 1 to 3.

**Expected:** 'Phones' shows only 'Phone A15, 6 GB, 128 GB, blue', and the header reads '3 pieces'. 'Accessories' shows the 10 accessories, and the header reads '95 pieces'. 'All' shows 11 rows and '98 pieces'. The chosen option is filled blue and the others are not. In Shop 2, 'Phones' shows '1 piece' (singular). Staff get the same results as the owner in Shop 1.

**Automated:** supabase/tests/stock.test.sql

### ST-07 Search by typed words: partial, any order, any case, spaces ignored
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1) on 'Shop 1', Stock tab, filter 'All'.

1. Type 'glass' in 'Search name, SKU or IMEI'.
2. Replace it with 'a15'.
3. Replace it with 'CHARGER fast'.
4. Replace it with '   neckband   ' (spaces before and after).
5. Replace it with 'charger'.
6. Replace it with 'demo', then with 'blue'.
7. Clear the field.

**Expected:** The list updates as you type, with no search button needed. 'glass' shows only 'Tempered glass A15' ('2 pieces'). 'a15' shows 'Phone A15, 6 GB, 128 GB, blue', 'Back cover A15' and 'Tempered glass A15' ('8 pieces'). 'CHARGER fast' shows only 'Fast charger 25 W'. 'neckband' with spaces shows 'Neckband'. 'charger' shows 'Car charger' and 'Fast charger 25 W'. 'demo' (the brand) and 'blue' (the variant) each show the phone. Clearing the field brings back all 11 rows and '98 pieces'.

**Automated:** manual

### ST-08 Search by our own code (SKU), any case
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Fresh demo data. Staff (9000000002, demo-shop-1), Stock tab.

1. Type 'A-0006'.
2. Replace it with 'a-0001'.
3. Replace it with 'P-0001'.

**Expected:** 'A-0006' shows only 'Neckband' (5, red, 'running low'). 'a-0001' shows only 'Fast charger 25 W' (0, 'out of stock'). 'P-0001' shows only 'Phone A15, 6 GB, 128 GB, blue' (3).

**Automated:** supabase/tests/stock.test.sql

### ST-09 Search by IMEI: either SIM slot, a phone in the other shop, and a partial IMEI
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1) on 'Shop 1', Stock tab. Demo handsets: Shop 1 has 350000000001002/1003, 350000000001004/1005 and 350000000001006/1007. Shop 2 has 350000000001008/1009.

1. Type 350000000001002.
2. Replace it with 350000000001003 (the second IMEI of the same phone).
3. Replace it with 350000000001008 (the handset in Shop 2).
4. Replace it with 35000000000100 (only 14 digits).

**Expected:** Each of the first three shows exactly one row: 'Phone A15, 6 GB, 128 GB, blue' with count 3 and hint '₹48,250, Shop 2 has 1'. The Shop 2 IMEI still finds the model and shows where the stock is. The 14-digit text shows 'No product found', because an IMEI must match in full.

**Automated:** supabase/tests/stock.test.sql

### ST-10 Staff cannot find another shop's handset by IMEI
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Fresh demo data. Staff (9000000002, demo-shop-1), Stock tab.

1. Type 350000000001008 (the handset kept in Shop 2).
2. Replace it with 350000000001006 (a Shop 1 handset).

**Expected:** 350000000001008 shows 'No product found'. Nothing about Shop 2 appears. 350000000001006 shows 'Phone A15, 6 GB, 128 GB, blue' with count 3 and hint '₹48,250' only.

**Automated:** supabase/tests/stock.test.sql

### ST-11 No match message, and search combined with the filter
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1) on 'Shop 1', Stock tab.

1. Type 'xyz'.
2. Clear the field.
3. Tap 'Phones', then type 'glass'.
4. Tap 'All' with 'glass' still typed.

**Expected:** 'xyz' shows 'No product found', and the header reads '0 pieces'. Clearing brings back the full list. 'Phones' with 'glass' shows 'No product found'. 'All' with 'glass' shows 'Tempered glass A15'. The message 'No products yet' never appears here, because it is only for a business with no products at all.

**Automated:** manual

### ST-12 Scan a code into the search with the blue scan button
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** An Android phone running the app, with camera permission not yet decided. A laptop screen showing a QR code that contains the text A-0001 and a Code 128 barcode of 350000000001004 (any barcode generator). Staff (9000000002, demo-shop-1), Stock tab, fresh demo data.

1. Tap the blue scan button to the right of 'Search name, SKU or IMEI'.
2. If 'Allow the camera to scan codes' appears, tap 'Allow camera' and allow it in the Android prompt.
3. Point the camera at the A-0001 QR code.
4. Tap the scan button again and point the camera at the IMEI barcode.
5. Tap the scan button again, then tap 'Light on', then 'Light off'.
6. Tap the scan button once more.

**Expected:** A camera box (about 200 dp high) opens under the search, with the hint 'Scan IMEI, barcode or QR label'. On the QR code the phone buzzes once, the search field fills with 'A-0001', the camera closes, and the list shows only 'Fast charger 25 W'. On the barcode the field shows 350000000001004 and the list shows 'Phone A15, 6 GB, 128 GB, blue'. 'Light on' turns the torch on and changes to 'Light off'. Tapping the scan button while the camera is open closes it. Typed search keeps working throughout.

**Automated:** manual

### ST-13 Camera permission refused: the scan box explains it and offers settings
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Android phone. In Android Settings > Apps > the shop app > Permissions, set Camera to 'Don't allow'. Signed in as staff (9000000002, demo-shop-1).

1. Open the 'Stock' tab and tap the blue scan button.
2. If 'Allow camera' is shown, tap it and refuse again in the Android prompt.
3. When 'Open settings' is shown, tap it.
4. Come back to the app and type 'glass' in the search.

**Expected:** The box reads 'Allow the camera to scan codes' with 'Allow camera' while Android can still ask. Once Android will not ask again, it shows 'Open settings', which opens the app's Android settings page. The app does not crash. Typed search still works ('Tempered glass A15').

**Automated:** manual

### ST-14 'Low stock first' sort puts what needs reordering on top, most urgent first
**Who:** both · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data. Staff (9000000002, demo-shop-1) or owner on 'Shop 1', Stock tab, filter 'All'.

1. Under 'Sort', tap 'Low stock first'.
2. Tap 'Accessories' while 'Low stock first' is still chosen.
3. Tap 'All', then under 'Sort' tap 'Name'.

**Expected:** 'Low stock first' order: 'Fast charger 25 W' 0 ('out of stock'), 'USB-C cable 1 m' 1, 'Tempered glass A15' 2, 'Back cover A15' 3, 'Earphones' 4, 'Neckband' 5 (all red, 'running low'). Then 'Phone A15, 6 GB, 128 GB, blue' 3, which is not red because it has no limit. Then 'Car charger', 'OTG adapter', 'Phone stand' and 'Power bank 10,000 mAh' (20 each). With 'Accessories' the order is the same without the phone. 'Name' brings back the ST-01 order. The header count does not change with the sort ('98 pieces').

**Automated:** supabase/tests/stock.test.sql

### ST-15 'Low stock first' in 'All shops' and in Shop 2
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1).

1. On Home pick 'All shops'. On Stock choose 'Low stock first'.
2. On Home pick 'Shop 2', then return to Stock (the sort stays on 'Low stock first').

**Expected:** In All shops nothing is red, and rows go by combined count: 'Phone A15, 6 GB, 128 GB, blue' 4, 'Fast charger 25 W' 12, 'USB-C cable 1 m' 13, 'Tempered glass A15' 14, 'Back cover A15' 15, 'Earphones' 16, 'Neckband' 17, then 'Car charger', 'OTG adapter', 'Phone stand', 'Power bank 10,000 mAh' (32 each). In Shop 2: 'Phone A15, 6 GB, 128 GB, blue' 1 first, then all ten accessories at 12, A to Z.

**Automated:** supabase/tests/stock.test.sql

### ST-16 Item screen for an accessory in one shop, with Last cost for the owner
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1) on 'Shop 1', Stock tab.

1. Tap the 'Fast charger 25 W' row.
2. Read the whole screen, scrolling down.

**Expected:** The title reads 'Fast charger 25 W' with no subtitle, and 'Back' is at the top right. 'In stock' shows a large red 0 with 'out of stock' in red. There is no 'In each shop' section, because only one shop is in view. 'Details' shows 'Selling price' ₹249, 'Last cost' ₹125, 'GST' 18%, 'HSN' 8517, 'Code' A-0001, 'Barcode' '—' with the hint 'App code, we print the label', and 'Low-stock limit' 5. There is no 'IMEIs in stock' section (accessory). 'Recent movements' reads 'No movements yet' (the demo data has none). There are no edit, save or delete buttons: the screen is read-only.

**Automated:** supabase/tests/stock.test.sql

### ST-17 Item screen for a phone in 'All shops': per-shop breakdown and IMEIs in stock
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1) with Home on 'All shops'.

1. Open the 'Stock' tab and tap 'Phone A15, 6 GB, 128 GB, blue'.
2. Read every section.

**Expected:** The title reads 'Phone A15' and the subtitle 'Demo, 6 GB, 128 GB, blue'. 'In stock' shows 4 in normal colour with no note. 'In each shop' lists 'Shop 1' 3 and 'Shop 2' 1, neither red. 'Details' shows 'Selling price' ₹48,250, 'Last cost' ₹43,000, 'GST' 18%, 'HSN' 8517, 'Code' P-0001, 'Barcode' '—' with 'App code, we print the label', and no 'Low-stock limit' row. 'IMEIs in stock' lists one row per handset (first IMEI only): 'IMEI 350000000001002' Shop 1, 'IMEI 350000000001004' Shop 1, 'IMEI 350000000001006' Shop 1, 'IMEI 350000000001008' Shop 2. The handset sold on the demo bill (350000000001010) is not listed. 'Recent movements' reads 'No movements yet'.

**Automated:** supabase/tests/stock.test.sql

### ST-18 'In each shop' marks the shop that is at or below the limit
**Who:** owner · **Priority:** P2 · **Kind:** ui  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1) on 'All shops'.

1. On Stock, tap 'Neckband' and read 'In stock' and 'In each shop'.
2. Tap 'Back', then open 'Fast charger 25 W'.

**Expected:** Neckband: 'In stock' 17 in normal colour, with no note. 'In each shop': 'Shop 1' 5 in red, 'Shop 2' 12 in normal colour. 'Selling price' ₹499, 'Last cost' ₹250, 'Code' A-0006, 'Low-stock limit' 5. Fast charger 25 W: 'In stock' 12, with 'Shop 1' 0 in red and 'Shop 2' 12. Note for the owner: these red shop counts have no words beside them, unlike the rest of the app ('red always with words'). Log it if words are wanted.

**Automated:** supabase/tests/stock.test.sql

### ST-19 Staff item screen: never any cost, only their own shop's handsets
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Fresh demo data. Staff (9000000002, demo-shop-1), Stock tab.

1. Tap 'Phone A15, 6 GB, 128 GB, blue' and read the screen.
2. Tap 'Back' and open 'Neckband'.

**Expected:** Phone A15: 'In stock' 3. There is no 'In each shop' section. 'Details' shows 'Selling price' ₹48,250, 'GST' 18%, 'HSN' 8517, 'Code' P-0001 and 'Barcode' '—', and there is NO 'Last cost' row. 'IMEIs in stock' lists only 350000000001002, 350000000001004 and 350000000001006, all 'Shop 1'. 350000000001008 never appears. Neckband: a red 5 with 'running low', and 'Low-stock limit' 5. There is no 'Last cost' row, and no cost or profit shows anywhere.

**Automated:** supabase/tests/stock.test.sql

### ST-20 Same phone, owner then staff: no left-over cost or other-shop numbers
**Who:** both · **Priority:** P1 · **Kind:** security  
**Before you start:** Fresh demo data. One Android phone.

1. Sign in as owner (9000000001, demo-shop-1), pick 'All shops', and open Stock > 'Phone A15, 6 GB, 128 GB, blue'. Note 'Last cost' ₹43,000 and the Shop 2 IMEI.
2. Tap 'Back'. Go to Home, tap the shop name, then tap 'Sign out'.
3. Sign in as staff (9000000002, demo-shop-1).
4. Open Stock (watch the list while it loads) and open 'Phone A15, 6 GB, 128 GB, blue'.

**Expected:** Even for a moment while loading, staff never see 'Last cost', 'In each shop', IMEI 350000000001008, or any 'Shop 2 has' hint. Home shows 'Shop 1', and the list shows '98 pieces'.

**Automated:** manual

### ST-21 A sale lowers stock, marks the item out of stock and logs a 'Sale' movement
**Who:** staff · **Priority:** P1 · **Kind:** data  
**Before you start:** Fresh demo data. Staff (9000000002, demo-shop-1). This case changes the demo data.

1. On Stock, check that 'USB-C cable 1 m' shows 1 ('running low') and the header reads '98 pieces'.
2. Go to Home > 'New bill' > 'Add by name', type 'USB-C', and tap 'USB-C cable 1 m' (₹299).
3. Under 'Cash' tap 'Rest' (₹299), tap 'Save bill', then close the saved bill.
4. Open the 'Stock' tab (pull down to refresh if it has not changed yet).
5. Choose 'Low stock first', then open 'USB-C cable 1 m'.

**Expected:** The header reads '97 pieces'. 'USB-C cable 1 m' shows a red 0 with 'out of stock'. With 'Low stock first', the top two rows are 'Fast charger 25 W' 0 and 'USB-C cable 1 m' 0, in that order. The item screen shows 'In stock' 0 in red with 'out of stock'. Under 'Recent movements' there is one row: 'Sale', -1, with the hint 'today's date (for example 31 Dec 2026), Shop 1'.

**Automated:** supabase/tests/sales.test.sql

### ST-22 Cancelling a bill puts stock back and logs 'Bill cancelled'
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** ST-21 has been done. Owner (9000000001, demo-shop-1) on 'Shop 1'.

1. On Home tap 'See bills' and open the ₹299 bill for 'USB-C cable 1 m'.
2. Tap 'Cancel this bill'. In 'Cancel this bill?' ('The stock goes back and the money is marked as returned.') tap 'Cancel bill'.
3. Open the 'Stock' tab, then 'USB-C cable 1 m'.
4. Sign in as staff (9000000002, demo-shop-1) and open the same item.

**Expected:** The list shows 'USB-C cable 1 m' at 1 in red with 'running low', and the header reads '98 pieces' again. 'Recent movements', newest first: 'Bill cancelled' +1, then 'Sale' -1, both with today's date and 'Shop 1'. Staff see the same two movements, with no cost.

**Automated:** supabase/tests/sales.test.sql

### ST-23 Selling a handset removes its IMEI from 'IMEIs in stock'
**Who:** staff · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data, with no phone sold in Shop 1 since the reload. Staff (9000000002, demo-shop-1). This case changes the demo data.

1. Go to Home > 'New bill' > 'Add by name', type 350000000001002, and tap the 'Phone A15, 6 GB, 128 GB, blue' row with the hint 'IMEI 350000000001002'.
2. Under 'Cash' tap 'Rest' (₹48,250) and tap 'Save bill'. Close.
3. Open Stock and the phone's item screen.
4. On the Stock tab, type 350000000001002 in the search.

**Expected:** The phone row shows 2, and the header is 1 lower than before. The item shows 'In stock' 2. 'IMEIs in stock' lists only 'IMEI 350000000001004' and 'IMEI 350000000001006' (Shop 1). 'Recent movements' shows 'Sale' -1, today, Shop 1. Searching the sold IMEI still finds the model row (count 2): search finds the product, even for a handset that has been sold.

**Automated:** supabase/tests/sales.test.sql

### ST-24 'Already in shop' stock entry raises the count, clears 'running low' above the limit, and logs 'Opening stock'
**Who:** staff · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data with 'Neckband' at 5 in Shop 1. Staff (9000000002, demo-shop-1).

1. Go to Home > 'Add stock' > 'Already in shop' > 'Scan first item'.
2. In 'Or type a name or code', type 'Neckband' and tap 'Neckband'.
3. Leave 'How many?' at 1. Tap 'Add to list', then 'Save stock'. 'Stock saved' shows '1 piece'. Tap 'Done'.
4. Check Home 'Running low', then open Stock and the 'Neckband' item.

**Expected:** Home 'Running low' drops by one (6 to 5 items on fresh data). On Stock, 'Neckband' shows 6 in normal colour with no 'running low', and the header is 1 higher. With 'Low stock first', Neckband now comes after the red rows. The item shows 'In stock' 6, not red. 'Recent movements' shows 'Opening stock' +1, today, Shop 1. There is no 'Last cost' row.

**Automated:** supabase/tests/add_stock.test.sql, supabase/tests/stock.test.sql

### ST-25 Owner's costed vendor bill updates 'Last cost' to the per-piece cost before GST
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data ('Tempered glass A15' at 2 in Shop 1, Last cost ₹175). Owner (9000000001, demo-shop-1) on 'Shop 1'.

1. Go to Home > 'Add stock'. Leave 'Which shop?' on 'Shop 1' and 'From a vendor' chosen.
2. Tap 'Choose vendor', pick 'Demo Vendor 1', and type 'ST-TEST-1' in 'Bill number'. Choose 'GST bill'.
3. Tap 'Scan first item', type 'Tempered glass', and tap 'Tempered glass A15'. Set 'How many?' to 10 and 'Cost of one piece, before GST' to 180. Tap 'Add to list'.
4. Leave 'Paid now' empty and tap 'Save stock', then 'Done'.
5. Open Stock > 'Tempered glass A15'.
6. Sign in as staff (9000000002, demo-shop-1) and open the same item.

**Expected:** The list shows 'Tempered glass A15' at 12, not red. The owner's item shows 'Last cost' ₹180: the cost of one piece before GST, not ₹212.40. 'Recent movements' shows 'Purchase' +10, today, Shop 1. Staff see 12 and the 'Purchase' movement, but no 'Last cost' row.

**Automated:** supabase/tests/add_stock.test.sql

### ST-26 Stock added by staff has no cost; 'Last cost' changes only after the owner enters it
**Who:** both · **Priority:** P1 · **Kind:** security  
**Before you start:** Demo data ('Car charger' at 20 in Shop 1, Last cost ₹300). Staff phone and owner phone (or sign in one after the other).

1. As staff (9000000002, demo-shop-1): go to Home > 'Add stock' > 'From a vendor'. Choose 'Demo Vendor 2' and type 'ST-TEST-2' in 'Bill number'. Add 'Car charger' with 'How many?' 5, check that no cost field is shown, and tap 'Save stock'. Tap 'Done'.
2. As owner (9000000001, demo-shop-1) on 'Shop 1': open Stock > 'Car charger'.
3. On Home tap 'Cost not entered' and open the 'Demo Vendor 2' bill. Enter 320 for 'Car charger', leave the payment empty, and tap 'Save cost'.
4. Open Stock > 'Car charger' again.

**Expected:** Staff never see a cost field. 'Stock saved' says 'The owner fills in the cost later.' Straight away the owner sees 'Car charger' at 25 and 'Purchase' +5, while 'Last cost' still shows ₹300. After 'Save cost', 'Last cost' shows ₹320. Staff never see either cost.

**Automated:** supabase/tests/add_stock.test.sql

### ST-27 A new item shows its next own code, the price to the paisa, its GST rate, and hides empty optional rows
**Who:** both · **Priority:** P2 · **Kind:** data  
**Before you start:** Demo data (the accessory codes go up to A-0010). Staff (9000000002, demo-shop-1).

1. Go to Home > 'Add stock' > 'Already in shop' > 'Scan first item'. Type 'Test strap'. 'No item found' appears. Tap 'Add new item'.
2. Leave 'Accessory' chosen and Name 'Test strap'. Type '1,24,999.50' in 'Selling price, with GST', choose 5% under 'GST rate', and leave 'HSN code' and 'Tell me when stock falls to' empty. Set 'How many?' to 2. Tap 'Add to list', then 'Save stock', then 'Done'.
3. On Stock, search 'test strap' and open it.
4. Sign in as owner (9000000001, demo-shop-1). Open the item in 'All shops', then view the list in 'Shop 2'.

**Expected:** The row reads 'Test strap' 2 with the hint '₹1,24,999.50', not red. The item shows 'Selling price' ₹1,24,999.50, 'GST' 5%, no 'HSN' row, 'Code' A-0011, 'Barcode' '—' with 'App code, we print the label', and no 'Low-stock limit' row. 'Recent movements' shows 'Opening stock' +2. The owner also sees no 'Last cost' row, because no cost was entered and the entry waits under 'Cost not entered'. In All shops there is no 'In each shop' section, since only Shop 1 has ever held it. In Shop 2 the row shows 0 and 'out of stock', with the hint '₹1,24,999.50, Shop 1 has 2'.

**Automated:** packages/shared/src/shared.test.ts, supabase/tests/add_stock.test.sql

### ST-28 A product with no limit at zero says 'out of stock' and stays listed
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Demo data, with the Shop 2 handset (350000000001008) still in stock. Owner (9000000001, demo-shop-1). This case changes the demo data.

1. On Home pick 'Shop 2'. Tap 'New bill', check that 'Selling from' is 'Shop 2', tap 'Add by name', type 350000000001008, and tap that handset.
2. Under 'Cash' tap 'Rest' and tap 'Save bill'. Close.
3. Open Stock in Shop 2, then the phone's item screen.
4. Switch Home to 'Shop 1' and look at the phone row. Then switch to 'All shops' and open the item.

**Expected:** In Shop 2 the phone row shows 0 with 'out of stock' in red under it. The 0 itself is not red, because the phone has no limit. The hint reads '₹48,250, Shop 1 has 3' (or 2 if ST-23 was run), the header is 1 lower ('120 pieces' on otherwise fresh data), and the row is still listed. The item shows 'In stock' 0 with 'out of stock', and 'IMEIs in stock' reads 'out of stock'. In Shop 1 the hint is just '₹48,250', with no 'Shop 2 has 0'. In All shops, 'In each shop' shows Shop 2 at 0, not red. Home 'Running low' for Shop 2 stays '0 items'.

**Automated:** supabase/tests/stock.test.sql

### ST-29 Home 'Running low' compared with the Stock tab in 'All shops'
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1).

1. On Home with 'Shop 1', read 'Running low', then count the red rows on Stock.
2. Switch Home to 'All shops' and read 'Running low'.
3. Open Stock (All shops), count the red rows, and open 'Neckband'.

**Expected:** Shop 1: Home shows '6 items' and Stock shows 6 red rows. All shops: Home still shows '6 items', but the Stock list shows no red rows, because it compares each product's combined count (for example Neckband 17) with the limit. Inside Neckband, 'In each shop' shows Shop 1 at 5 in red. Record this difference for the owner to decide: Home counts a product if any shop is at or below its limit, while the All-shops list marks only combined totals.

**Automated:** supabase/tests/access_and_home.test.sql, supabase/tests/stock.test.sql

### ST-30 'Recent movements' follows the shop in view
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** ST-23 (a phone sold in Shop 1) and ST-28 (a phone sold in Shop 2) have been done.

1. As owner (9000000001, demo-shop-1) on 'All shops', open Stock > 'Phone A15, 6 GB, 128 GB, blue' and read 'Recent movements'.
2. Switch to 'Shop 1' and open it again, then switch to 'Shop 2' and open it again.
3. As staff (9000000002, demo-shop-1), open the same item.

**Expected:** All shops shows both 'Sale' -1 rows, newest on top, one ending 'Shop 1' and one ending 'Shop 2'. The Shop 1 view shows only the Shop 1 sale, and the Shop 2 view only the Shop 2 sale. Staff see only the Shop 1 sale.

**Automated:** manual

### ST-31 Pull down to refresh shows a sale made on another phone
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Two phones. Phone A: owner (9000000001, demo-shop-1) on 'Shop 1' with the Stock tab open, showing 'Earphones' at 4. Phone B: staff (9000000002, demo-shop-1).

1. On phone B, sell 1 'Earphones' with 'New bill' > 'Add by name', then 'Cash' > 'Rest' > 'Save bill'.
2. On phone A, without leaving the Stock tab, pull the list down.
3. On phone A, leave the app for more than 30 seconds, make another sale on phone B, and return to the app on phone A.

**Expected:** After the pull, the spinner shows briefly, then 'Earphones' reads 3 (still red, 'running low') and the header drops by 1. When the app comes back on screen after 30 seconds, the list refreshes by itself and shows the second sale.

**Automated:** manual

### ST-32 No internet on first opening of the Stock tab or an item
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Signed in as staff (9000000002, demo-shop-1), on Home. The Stock tab has not been opened yet in this app session.

1. Turn on aeroplane mode.
2. Tap the 'Stock' tab.
3. Turn aeroplane mode off and tap 'Try again'.
4. Turn aeroplane mode on again and tap a product not opened before (for example 'OTG adapter').
5. Tap 'Back'.

**Expected:** Stock shows 'No internet connection', 'Check the Wi-Fi or mobile data, then try again.' and a 'Try again' button. No pieces total and no spinner are left running. After going back online, 'Try again' loads the list. The item screen is titled 'Stock' and shows the same no-internet message with 'Try again'. 'Back' returns to the list. Nothing crashes.

**Automated:** manual

### ST-33 Going offline after the list has loaded: refresh and a new search
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Owner (9000000001, demo-shop-1) on 'Shop 1', with the Stock list loaded. 'glass' has not been searched in this session.

1. Turn on aeroplane mode and pull the list down.
2. Type 'glass' in the search.
3. Turn aeroplane mode off and tap 'Try again'.

**Expected:** After the pull, the spinner stops and the same list stays on screen. Today no 'Could not refresh' note appears on Stock (Home shows one). Log this if the team wants one. The new search shows 'No internet connection' with 'Try again', and the pieces total disappears. After going back online, 'Try again' shows 'Tempered glass A15'.

**Automated:** manual

### ST-34 Server problem (not a lost connection) shows the 'could not be loaded' state
**Who:** both · **Priority:** P3 · **Kind:** negative  
**Before you start:** Builder only, on the local database. The phone is online, but the server answers the stock request with an error (for example, only the database container is stopped while the API keeps running).

1. Open the 'Stock' tab and wait a few seconds (the app retries twice).
2. Restore the server and tap 'Try again'.

**Expected:** The tab shows 'This could not be loaded', 'Try again. If it keeps happening, tell the shop owner.' and 'Try again'. After the server is restored, 'Try again' loads the list. If the phone cannot reach the server at all, 'No internet connection' appears instead.

**Automated:** manual

### ST-35 Stock tab in Marathi
**Who:** both · **Priority:** P2 · **Kind:** localization  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1) on 'Shop 1'.

1. On Home tap 'EN / मराठी' to switch to Marathi.
2. Open the Stock tab and read the labels. Tap each filter and sort option.
3. Type 'xyz', then clear it. Tap the scan button.
4. Close the app fully and reopen it.

**Expected:** The tab label reads 'स्टॉक', the title 'स्टॉक' and the header '98 नग'. The search label reads 'नाव, SKU किंवा IMEI शोधा'. The filter shows 'सर्व' / 'फोन' / 'अ‍ॅक्सेसरी'. The sort label is 'क्रम' with 'नाव' / 'कमी स्टॉक आधी'. Red notes read 'स्टॉक कमी' and 'स्टॉक संपला'. A hint reads '₹249, Shop 2 मध्ये 12'. 'xyz' shows 'वस्तू सापडली नाही'. The camera hint reads 'IMEI, बारकोड किंवा QR लेबल स्कॅन करा', with 'लाइट चालू करा'. Product and shop names stay as entered. Marathi is still on after reopening, and no English label is left on the screen.

**Automated:** manual

### ST-36 Item screen and movements in Marathi
**Who:** owner · **Priority:** P2 · **Kind:** localization  
**Before you start:** Marathi on (ST-35). Owner (9000000001, demo-shop-1) on 'All shops'. At least one sale has been made today (for example ST-21).

1. Open 'Neckband', then 'Phone A15, 6 GB, 128 GB, blue', then the item that was sold today.

**Expected:** The labels read 'स्टॉकमध्ये', 'प्रत्येक दुकानात', 'तपशील', 'विक्री किंमत', 'शेवटची खरेदी किंमत', 'GST', 'HSN', 'कोड', 'बारकोड' with 'अ‍ॅप कोड, लेबल आपण प्रिंट करतो', 'कमी स्टॉक मर्यादा', 'स्टॉकमधील IMEI', 'अलीकडील हालचाली' and 'मागे'. An item with no movements reads 'अजून हालचाल नाही'. A sale reads 'विक्री' -1 with a Marathi date such as '31 डिसें 2026, Shop 1'. Other reasons, where present, read 'बिल रद्द', 'सुरुवातीचा स्टॉक' and 'खरेदी'.

**Automated:** manual

### ST-37 Dark mode on the Stock tab, camera and item screen
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Fresh demo data. Staff (9000000002, demo-shop-1). Android dark theme switched on.

1. Open the Stock tab, then choose 'Phones' and 'Low stock first'.
2. Tap the scan button, then close it.
3. Open 'Fast charger 25 W'.
4. Switch the Android theme to light while the app is open.

**Expected:** The background is dark navy with light text, and the dividers are visible. Red counts and notes use a lighter red that stays readable. The chosen filter and sort options are light blue with dark text. The camera bar is white text on black. The item screen is dark too, with readable labels. Changing the theme updates the screens without a restart, and no text is hard to read in either theme.

**Automated:** manual

### ST-38 Larger text and display size
**Who:** both · **Priority:** P2 · **Kind:** ui  
**Before you start:** Android Settings > Display: font size at maximum and display size at large. Owner (9000000001, demo-shop-1) on 'Shop 1'.

1. Open the Stock tab and scroll the whole list.
2. Tap 'Accessories' and 'Low stock first'.
3. Open 'Phone A15, 6 GB, 128 GB, blue' and 'Power bank 10,000 mAh'.

**Expected:** All text grows. Long names wrap, and counts and 'running low' / 'out of stock' are never cut off or overlapping. The header 'Stock' and the pieces total stay readable. The filter and sort options and the scan button can still be tapped. The last row can be scrolled clear of the tab bar. On the item screen the title and subtitle stay on one line and may end in '…' (by design). Everything else wraps. Log it if the owner wants the full name visible.

**Automated:** manual

### ST-39 TalkBack reading and tap target sizes
**Who:** both · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** Android TalkBack on. Staff (9000000002, demo-shop-1).

1. On the Stock tab, swipe through every control and the first few rows.
2. Open the camera with the scan button.
3. Open an item and swipe through it.

**Expected:** 'Stock' is read as a heading. The search field is read as 'Search name, SKU or IMEI'. The scan button is read as 'Scan a code', button, and as selected while the camera is open. The filter options are read as radio buttons with their checked state, in a group labelled 'Stock'. The sort options are in a group labelled 'Sort'. Each row is one button that reads the name, the hint, the count and any note. The loading spinner is read as 'Loading'. On the item screen the title is a heading and 'Back' is a button. Every tap target is at least 48 dp (filter options 48, scan button 56, rows 56, 'Back' 48).

**Automated:** manual

### ST-40 'Back' and Android back return to the list as it was left, with no prompts
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1) on 'Shop 1'.

1. On Stock choose 'Accessories' and 'Low stock first', type 'a15', and open the camera with the scan button.
2. Tap 'Back cover A15', then tap 'Back' at the top right.
3. Tap 'Tempered glass A15', then use the Android system back gesture or button.

**Expected:** Each time the app returns to the Stock tab with 'Accessories', 'Low stock first' and 'a15' still applied and the same rows ('Back cover A15', 'Tempered glass A15'). The camera stops while the item screen is on top and runs again on return. No 'Leave without saving?' prompt appears anywhere in Stock, because these screens save nothing.

**Automated:** manual

### ST-41 A quick double tap on a row opens one item screen
**Who:** both · **Priority:** P3 · **Kind:** functional  
**Before you start:** Staff (9000000002, demo-shop-1), Stock tab.

1. Double-tap the 'Car charger' row quickly.
2. Tap 'Back' once.

**Expected:** One 'Car charger' item screen opens, and one 'Back' returns to the list. The code has no explicit guard against a quick double tap, so log it if two screens stack up. No data is at risk, because the Stock screens never save.

**Automated:** manual

### ST-42 The owner's chosen shop is remembered; staff always get their own shop
**Who:** both · **Priority:** P3 · **Kind:** functional  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1).

1. On Home pick 'All shops'. Close the app fully and reopen it.
2. Open Stock.
3. Sign out, then sign in as staff (9000000002, demo-shop-1) and open Stock.

**Expected:** After reopening, Home still reads 'All shops' and Stock shows '219 pieces'. After staff sign in, Home reads 'Shop 1' and Stock shows '98 pieces', never All shops.

**Automated:** manual

### ST-43 An item with a maker's barcode shows it and is found by scanning it
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** A real packed accessory with a printed EAN barcode that is not yet in the app. Staff (9000000002, demo-shop-1).

1. Go to Home > 'Add stock' > 'Already in shop' > 'Scan first item' and scan the pack. The message reads '<code>. This code is new. Add the item once, and next time it will be found.'
2. Tap 'Add new item'. Name it 'Test pack' and type 199 in 'Selling price, with GST'. Leave 'How many?' at 1. Tap 'Add to list', then 'Save stock', then 'Done'.
3. On Stock, tap the scan button and scan the pack.
4. Open the item.
5. Clear the search and type only the first 6 digits of the barcode.

**Expected:** The scan fills the search with the full code and shows 'Test pack' 1 with the hint '₹199'. On the item, 'Barcode' shows the pack's number with no 'App code, we print the label' hint, and 'Code' is the next free A-code (A-0011 on fresh data, A-0012 if ST-27 was run). Part of a barcode shows 'No product found', because a barcode must match in full.

**Automated:** manual

### ST-44 'Selling price' on the item already includes GST and matches the bill
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Fresh demo data. Owner (9000000001, demo-shop-1) on 'Shop 1'.

1. On Stock open 'Phone A15, 6 GB, 128 GB, blue'. Note 'Selling price' ₹48,250 and 'GST' 18%.
2. Go to Home > 'New bill' > 'Add by name', type 'Phone A15', and tap the handset with the hint 'IMEI 350000000001004'.
3. Read the line and the total. Leave 'Simple bill' chosen.
4. Tap 'Close' and confirm 'Leave without saving?' with 'Leave'.
5. Open Stock again.

**Expected:** The bill line and the total are both ₹48,250, marked 'Includes GST'. No GST is added on top of the selling price. (For this price the demo bill splits it into ₹40,889.84 before GST, plus CGST ₹3,680.08 and SGST ₹3,680.08.) After 'Leave', nothing is saved: Phone A15 still shows 3 in Shop 1, and 350000000001004 is still listed under 'IMEIs in stock'.

**Automated:** packages/shared/src/shared.test.ts, supabase/tests/sales.test.sql

## LB Labels (PDF / PNG)

### LB-01 Owner makes one label from an item in Stock and saves the PDF
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in as owner 9000000001 / demo-shop-1 on the phone. Shop 1 in view.

1. Open the Stock tab and tap 'Fast charger 25 W'.
2. Tap 'Make labels' at the bottom.
3. Check the screen without changing anything.
4. Tap 'Share PDF'. In the share sheet choose Files (or Drive) and save it.
5. Open the saved PDF.

**Expected:** Step 2: a full screen 'Labels' with '1 label to print' under the title and 'Close' at the top right. 'Label size' shows 50 × 25 mm selected, 38 × 25 mm and 40 × 30 mm. The preview is black on white: 'Fast charger 25 W', '₹249' in large type, 'Demo Mobiles' on the right, a barcode, and 'A-0001' under it. One row: 'Fast charger 25 W', 'A-0001, ₹249', 'Shown above', 'How many?' 1, 'Remove'. The footer says 'The PDF has every label, one per page. The PNG is the one label shown above. Save them in Files or Drive, or send them to the label printer app.' Step 4: the button shows a spinner, then the share sheet opens with a PDF named like 'labels-50x25mm.pdf'. Step 5: one page, 50 mm wide and 25 mm tall, looking the same as the preview. No cost appears anywhere.

**Automated:** packages/shared/src/shared.test.ts (labels: price text, page size, page count); browser check of the screen

### LB-02 Printed labels scan back to the right item
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** LB-01 done, or a PDF of several items. Something that can show or print the PDF: the label printer, any printer, or a second phone or laptop screen at full size.

1. Make labels for 'USB-C cable 1 m', 'Earphones' and 'OTG adapter', one each, and download the PDF.
2. Print it (or open it full size on another screen).
3. On the phone open 'New bill' and scan each label with the camera.
4. If the shop has a handheld barcode scanner, scan each label into a text box (for example Notes).

**Expected:** Step 3: each scan adds the right item to the bill: 'USB-C cable 1 m' ₹299, 'Earphones' ₹449, 'OTG adapter' ₹699. Step 4: the scanner types exactly A-0002, A-0005 and A-0010. Cancel the bill afterwards (go back and discard).

**Automated:** Scratchpad check: every label size decoded by a barcode reader at 203 and 300 dpi (not part of npm test)

### LB-03 Labels straight after Add stock, with the quantity just added
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Owner signed in, Shop 1 in view. Use the demo shop only if the builder will reload it afterwards; otherwise note the counts and correct them later.

1. On Home tap 'Add stock', choose 'Already in shop'.
2. Add 'Earphones' with 'How many?' 5, then 'Neckband' with 2. Tap 'Save stock'.
3. On 'Stock saved' read the text, then tap 'Make labels'.
4. Tap 'Share PDF' and open the file.

**Expected:** Step 3: '7 pieces' and '7 labels to print. Make them now, or later from the item in Stock.' with a 'Make labels' button. The Labels screen lists 'Earphones' with 'How many?' 5 and 'Neckband' with 2, and '7 labels to print' under the title. Step 4: the PDF has 7 pages: 5 Earphones labels then 2 Neckband labels.

**Automated:** Browser check (staff variant)

### LB-04 Staff make labels after adding stock, and see no cost
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1 (Shop 1).

1. Tap 'Add stock', choose 'Already in shop', add 'Phone stand' with 'How many?' 3, and save.
2. Tap 'Make labels'.
3. Look over the whole Labels screen and the PDF.

**Expected:** 'Stock saved' shows '3 labels to print. Make them now, or later from the item in Stock.' and 'The owner fills in the cost later.' The Labels screen shows 'How many?' 3. Neither the screen nor the label shows any cost or profit, only the selling price ₹649.

**Automated:** Browser check: staff opens Labels from Add stock with the count 4

### LB-05 An accessory with the maker's barcode gets no label prompt
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Owner signed in. An accessory that was saved with its maker's barcode (see AS-04).

1. Add 2 more of that accessory with 'Already in shop', scanning its barcode, and save.
2. Open the item in Stock and tap 'Make labels'.

**Expected:** Step 1: 'Stock saved' shows the pieces but no 'labels to print' line and no 'Make labels' button, because the box already has a barcode. Step 2: a label can still be made by hand; its barcode is our code (A-…), which also finds the item when scanned.

**Automated:** manual

### LB-06 Label size changes the preview and the file, and is remembered
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Labels open for 'Tempered glass A15' (Stock > item > Make labels).

1. Tap '38 × 25 mm'. Tap Share PDF, save it to Files and open it.
2. Tap '40 × 30 mm'. Tap Share PDF, save it to Files.
3. Close Labels, open it again from another item.
4. Sign in on a different phone (or after clearing the app's data) and open Labels.

**Expected:** Step 1: the preview gets narrower and the PDF page is 38 mm × 25 mm. Step 2: the preview is taller and the page is 40 mm × 30 mm. Step 3: 40 × 30 mm is still chosen. Step 4: a fresh phone starts at 50 × 25 mm (the size is kept on each phone).

**Automated:** packages/shared/src/shared.test.ts (page size line, points and pixels); browser check (size remembered)

### LB-07 Add items by search, choose which one the preview shows, remove items
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Labels open for 'Fast charger 25 W'.

1. In 'Add an item by name or code' type 'c'.
2. Type 'ca' and wait.
3. Tap 'USB-C cable 1 m'.
4. Type 'a-00' and look at the results.
5. Type 'zzzz'.
6. Tap 'Show' on 'Fast charger 25 W'.
7. Tap 'Remove' on 'Fast charger 25 W', then 'Remove' on the other item.
8. Tap 'Share PDF'.

**Expected:** Step 1: nothing is searched for a single letter. Step 2: matching items appear (for example 'Car charger', 'USB-C cable 1 m'), each with its code and price; 'Fast charger 25 W' is not offered because it is already listed. Step 3: the box clears, a 'USB-C cable 1 m' row is added with 'How many?' 1 and 'Shown above', and the preview changes to it; the title says '2 labels to print'. Step 4: items already listed are left out of the results; if every match is listed, it says 'Already in the list'. Step 5: 'No item found'. Step 6: the preview goes back to Fast charger, which now says 'Shown above'. Step 7: after the last one the screen says 'Add an item to make its labels'. Step 8: the same message shows in red at the bottom; no file is made.

**Automated:** Browser check (add by search, remove, empty list)

### LB-08 PNG of one label, at print quality
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Labels open with two items; 'USB-C cable 1 m' is 'Shown above'.

1. Tap 'Share PNG' and save the image.
2. Open the image and look at its size in pixels (a gallery's details view shows it).
3. Repeat with 38 × 25 mm and 40 × 30 mm.

**Expected:** Only the label in the preview is saved, named like 'label-A-0002.png'. Sizes: 591 × 295 for 50 × 25 mm, 449 × 295 for 38 × 25 mm, 472 × 354 for 40 × 30 mm (300 dots per inch). The barcode in the image scans as A-0002.

**Automated:** Browser check: the PNG is 449 × 295 and its barcode decodes

### LB-09 How many: blank, zero and more than 500 are refused
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Labels open with two items.

1. Clear 'How many?' on the first item and tap 'Share PDF'.
2. Type 0 and tap 'Share PDF'.
3. Type 499 on the first and 2 on the second, tap 'Share PDF'.
4. Change 499 to 10.

**Expected:** Steps 1 and 2: 'Enter a whole number' under that field and in red above the buttons; no file is made. Step 3: 'At most 500 labels at a time' shows in red as soon as the counts add up to 501, before any tap; Share PDF makes no file. Step 4: the message goes away and Share PDF works. The PNG button still saves the shown label whatever the counts.

**Automated:** Browser check (0 and over 500 refused, message clears)

### LB-10 Long names and big prices fit on the smallest label
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Owner signed in.

1. Open Labels for 'Power bank 10,000 mAh' and choose 38 × 25 mm.
2. Add 'Phone A15' (₹48,250) by search and tap 'Show' on it.
3. Tap Share PDF, save it to Files and look at each page closely.

**Expected:** The name takes at most two lines; a name too long for two lines ends with '…'. The price, the shop name and the barcode never overlap, and the code under the barcode is readable. The phone label shows its name, variant and ₹48,250.

**Automated:** packages/shared/src/shared.test.ts (text wrapping)

### LB-11 Labels from a laptop browser
**Who:** owner · **Priority:** P3 · **Kind:** functional  
**Before you start:** The app open in Chrome or Edge on a laptop (npm run mobile, then press w), owner signed in.

1. Open Labels for any item and set 'How many?' to 3.
2. Tap 'Download PDF'.
3. In the print dialog choose 'Save as PDF' (or the label printer), with scale 100% / Actual size and no margins.
4. Tap 'Download PNG'.

**Expected:** Step 2: the browser's print dialog opens showing 3 pages, each one label at the chosen size. Step 4: the browser downloads 'label-<code>.png'.

**Automated:** Browser check (print page count, PNG download)

### LB-12 First print on the shop's label printer (go-live check)
**Who:** owner · **Priority:** P1 · **Kind:** device  
**Before you start:** The label printer with a roll whose size matches one of the three sizes, its app or driver installed on the phone or laptop.

1. Choose that size in Labels and download a PDF with 3 labels.
2. Print it with scaling off (100% or Actual size) and no margins.
3. Scan each printed label with New bill's camera and with the handheld scanner.

**Expected:** Each page lands on exactly one label, with no blank label between them and nothing cut off. The bars are crisp, not smudged. Every label scans to the right item. If the printer only prints images, print the PNG instead. Note any setting that had to change.

**Automated:** manual (needs the printer)

### LB-13 Labels screen in Marathi, dark mode and the largest text
**Who:** owner · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** Owner signed in.

1. Switch the language to Marathi and open Labels.
2. Turn on dark mode.
3. Set the phone's text size to the largest and open Labels again.
4. With TalkBack on, move through the screen.

**Expected:** Step 1: all screen text is in Marathi ('लेबल', 'लेबलचा आकार', 'किती?', 'हटवा', 'PNG शेअर करा', 'PDF शेअर करा', '50 × 25 मिमी'); item names and the shop name on the label stay as entered. Step 2: the screen turns dark but the preview stays black on white, as the label prints. Step 3: text grows without overlapping; Remove, Show and both buttons stay easy to tap. Step 4: TalkBack reads the preview as name, price and code, each row as name plus 'Shown above' or 'Show', and 'Remove, <item>'.

**Automated:** Browser check (Marathi and dark mode screenshots)

### LB-14 No internet while making labels
**Who:** owner · **Priority:** P3 · **Kind:** negative  
**Before you start:** Owner signed in.

1. Turn on airplane mode, then open Labels from an item.
2. Turn the internet back on and tap 'Try again'.
3. With Labels already loaded, turn on airplane mode and tap 'Share PDF'.

**Expected:** Step 1: a load problem message with 'Try again' instead of the row. Step 2: the item loads. Step 3: the PDF is still made (it is made on the phone) and the share sheet opens.

**Automated:** manual

### LB-15 A big stock entry: more than 500 labels are split, never lost
**Who:** staff · **Priority:** P2 · **Kind:** negative  
**Before you start:** Signed in as staff 9000000002 / demo-shop-1. Use the demo shop only if the builder reloads it afterwards.

1. Add stock, 'Already in shop': 'USB-C cable 1 m' with 'How many?' 800. Save.
2. On 'Stock saved' tap 'Make labels'.
3. Change 'How many?' to 500 and tap 'Share PDF'.
4. Change it to 300 and tap 'Share PDF' again.

**Expected:** Step 2: 'How many?' shows 800 (not cut down), the title says '800 labels to print' and 'At most 500 labels at a time' shows in red straight away. Steps 3 and 4: each makes a PDF (500 pages, then 300), so all 800 pieces get a label.

**Automated:** Browser check (a link asking for 800 keeps 800 and shows the limit message)

### LB-16 Names with &, ' and " print as written
**Who:** owner · **Priority:** P3 · **Kind:** functional  
**Before you start:** Owner signed in. In Settings the business name is changed to include '&' (for example 'Demo Mobiles & Co'); change it back afterwards.

1. Open Labels for any item.
2. Look at the shop name on the preview, then share the PNG and the PDF and open both.

**Expected:** The preview, the PNG and the PDF all read 'Demo Mobiles & Co', never '&amp;'.

**Automated:** packages/shared/src/shared.test.ts (the preview gets back the text that was escaped); browser check with 'Test Mobiles & Co'

## CU Customers, Take payment and the Customer report

### CU-01 Owner, Shop 1: Customers tab lists everyone, those who owe first, amounts in red
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo shop data unchanged from supabase/seed.sql. Signed in as owner (Mobile number 9000000001, Password demo-shop-1). The Home header shows 'Shop 1'. If it does not, tap the shop name and choose 'Shop 1'.

1. On Home, read the 'Customers owe you' row.
2. Tap the 'Customers' tab.
3. Without typing a search, read the list from top to bottom.

**Expected:** Home 'Customers owe you' shows ₹62,300 with '14 customers'. The Customers screen has the title 'Customers', a 'Search by name or number' box and a report icon at the top right. There are 14 rows. Each row has the name, the number masked (first 2 and last 2 digits shown, X in between) and a chevron. Every amount is in red, highest first: Sunita Jadhav ₹12,500, Ganesh Patil ₹8,000, Amol Shinde ₹6,400, Pooja Kulkarni ₹5,200, Vikas More ₹4,800, Rekha Pawar ₹4,500, Imran Shaikh ₹4,100, Kiran Deshmukh ₹3,700, Manisha Gaikwad ₹3,300, Sachin Bhosale ₹2,900, Anita Chavan ₹2,500, Nilesh Kale ₹2,100, Farida Khan ₹1,500, Santosh Mane ₹800. The amounts add up to ₹62,300, the same as Home. Amounts use Indian grouping and show no paise.

**Automated:** supabase/tests/customers.test.sql; supabase/tests/access_and_home.test.sql

### CU-02 Owner: 'All shops' and 'Shop 2' views change balances and order
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data unchanged. Signed in as owner (9000000001 / demo-shop-1), in 'Shop 1'.

1. On Home, tap the shop name 'Shop 1'. In the 'Shop and login' sheet, tap 'All shops'.
2. Read Home 'Customers owe you', then open the 'Customers' tab.
3. Go back to Home, tap the shop name and choose 'Shop 2'. Read Home, then open the 'Customers' tab.
4. Close the app fully and open it again. Check the shop shown on Home.
5. Switch back to 'Shop 1'.

**Expected:** All shops: Home shows ₹63,800 and '14 customers'. The list matches Shop 1 except Santosh Mane, who shows ₹2,300 (₹800 owed to Shop 1 plus ₹1,500 owed to Shop 2) and sits between Anita Chavan ₹2,500 and Nilesh Kale ₹2,100. Shop 2: Home shows ₹1,500 and '1 customer'. Santosh Mane is first with ₹1,500 in red. The other 13 customers show no amount and are listed A to Z (Amol Shinde, Anita Chavan, Farida Khan, Ganesh Patil, Imran Shaikh, Kiran Deshmukh, Manisha Gaikwad, Nilesh Kale, Pooja Kulkarni, Rekha Pawar, Sachin Bhosale, Sunita Jadhav, Vikas More). After the restart, the app still shows the shop chosen last.

**Automated:** supabase/tests/customers.test.sql; supabase/tests/access_and_home.test.sql

### CU-03 Staff see only Shop 1: no other shops, no report, no cancel, no cost or profit
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Demo data unchanged. Signed in as staff of Shop 1 (Mobile number 9000000002, Password demo-shop-1).

1. On Home, tap the shop name 'Shop 1' and read the sheet. Tap 'Close'.
2. Open the 'Customers' tab and look at the header.
3. Tap 'Santosh Mane'.
4. Tap 'Back'. Tap 'Ganesh Patil', then tap the bill row under 'History'.

**Expected:** The 'Shop and login' sheet shows 'Demo Staff, Staff' and only 'Shop 1'. There is no 'Shop 2', no 'All shops' and no 'Business & shops'. The Customers header has no report icon. The list is the same as the owner's Shop 1 view, with Santosh Mane at ₹800. Santosh Mane's screen shows 'Pending' and ₹800, never ₹2,300 (the Shop 2 due is hidden), and History says 'No bills or payments yet'. Ganesh Patil's bill opens with 'Send on WhatsApp' but no 'Cancel this bill'. No purchase cost, margin or profit appears anywhere on these screens.

**Automated:** supabase/tests/customers.test.sql; supabase/tests/access_and_home.test.sql

### CU-04 Search customers by name: partial, any case, no match
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data unchanged. Signed in as owner in 'Shop 1', or as staff. 'Customers' tab open.

1. In 'Search by name or number', type 'jadh'.
2. Clear the box and type 'PATIL'.
3. Clear the box and type 'xyz'.
4. Clear the box completely.

**Expected:** 'jadh' shows only Sunita Jadhav, ₹12,500. 'PATIL' shows only Ganesh Patil, ₹8,000 (case does not matter). 'xyz' shows 'No customer found'. With the box empty, all 14 rows come back in owed-first order. Results update while typing; there is no need to press search.

**Automated:** supabase/tests/customers.test.sql

### CU-05 Search customers by number: needs 3 or more digits, spaces ignored
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data unchanged. Signed in as owner in 'Shop 1', or as staff. 'Customers' tab open.

1. In 'Search by name or number', type '0002'.
2. Clear the box and type '02'.
3. Clear the box and type '98 000'.

**Expected:** '0002' shows only Sunita Jadhav, whose number contains those digits. '02' shows 'No customer found': numbers are searched only from 3 digits on, and no name contains '02'. '98 000' shows all 14 demo customers (spaces are ignored). The list only ever shows masked numbers, never full ones.

**Automated:** supabase/tests/customers.test.sql

### CU-06 Customer screen: balance, history row and bill details for Ganesh Patil (tax-inclusive, GST halves)
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Demo data unchanged (Ganesh Patil's seeded bill is not cancelled). Signed in as owner (9000000001 / demo-shop-1), in 'Shop 1'.

1. Open 'Customers', then tap 'Ganesh Patil'.
2. Read the whole screen, including the footer.
3. Under 'History', tap the row 'S1/26-27/0001'.
4. Tap 'Back' twice.

**Expected:** The header shows 'Ganesh Patil' with the masked number under it and 'Back' at the top right. Above the amount it says 'Pending', or 'Pending, oldest N days' if the demo data was loaded N or more days ago. The big amount is ₹8,000 in red. 'History' has one row: 'S1/26-27/0001', with the hint '<day Mon year>, Phone A15, 6 GB, 128 GB, blue', ₹48,250 and a chevron. The footer has 'Remind' (outline) and 'Take payment' (orange). The 'Bill' screen shows 'S1/26-27/0001' and '<date>, Shop 1, Ganesh Patil, Simple bill'. The line reads 'Phone A15, 6 GB, 128 GB, blue × 1', ₹48,250. 'Total' is ₹48,250 with 'Includes GST ₹7,360.16' (CGST ₹3,680.08 = SGST ₹3,680.08). 'Pending' is ₹8,000 in red (₹48,250 minus ₹18,400 cash and ₹21,850 UPI). 'Back' returns to the customer, then to the list.

**Automated:** supabase/tests/sales.test.sql; packages/shared/src/shared.test.ts

### CU-07 Age of the oldest due: 'Pending, oldest N days' wording, singular, English and Marathi
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Builder: open local Supabase Studio (http://localhost:44323), Table editor, customer_dues. Find each customer's id in the customers table. Set made_at of Sunita Jadhav's Shop 1 'opening' row to 24 days before now, and Amol Shinde's to 25 hours before now. Leave Pooja Kulkarni unchanged. Signed in as owner in 'Shop 1', or as staff.

1. Open 'Customers', then 'Sunita Jadhav'. Read the line above the amount.
2. Open 'Amol Shinde'.
3. Open 'Pooja Kulkarni'.
4. On Home, tap 'EN / मराठी' to switch to Marathi. Open Sunita Jadhav again, then switch back to English.

**Expected:** Sunita shows 'Pending, oldest 24 days'. Amol shows 'Pending, oldest 1 day' (singular). Pooja shows 'Pending' if the demo data was loaded less than a day ago, otherwise 'Pending, oldest N days'. In Marathi, Sunita shows 'उधारी, सर्वात जुनी 24 दिवस'. The list order is still by amount owed, not by age.

**Automated:** manual

### CU-08 Customer who owes nothing in the shop in view: no Remind, empty history
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo data unchanged. Owner signed in, with 'Shop 2' chosen on Home.

1. Open 'Customers' and tap 'Ganesh Patil'.
2. Read the amount, history and footer.
3. Switch Home to 'Shop 1' and open Ganesh Patil again.

**Expected:** In Shop 2 the screen shows 'No pending amount' and ₹0 in normal text, not red. History says 'No bills or payments yet', because his bill belongs to Shop 1. The footer has only 'Take payment', with no 'Remind'. In Shop 1 the screen shows ₹8,000 in red, the bill row and 'Remind' again.

**Automated:** supabase/tests/customers.test.sql

### CU-09 Set-up 'Trial Tester': a new customer from a bill appears with the pending amount and the bill in history
**Who:** staff · **Priority:** P2 · **Kind:** functional  
**Before you start:** Staff of Shop 1 signed in (9000000002 / demo-shop-1). The tester has their own WhatsApp number that is not yet a customer. Never use a real customer's number, and do not write the number in the test log. Later cases refer to this customer as 'Trial Tester'.

1. On Home, tap 'New bill'.
2. Tap 'Add by name'. In 'Or type a name or code', type 'Phone stand' and tap 'Phone stand' (₹649).
3. Tap 'Add by name' again. Type 'OTG adapter' and tap it (₹699). Check that the total is ₹1,348.
4. In 'Customer mobile', type the tester's own number. In 'Customer name (New customer)', type 'Trial Tester'.
5. In 'Cash', type 848. Check that 'Pending' shows ₹500.
6. Tap 'Save, WhatsApp'. Go back to the app without sending, then tap 'Close'.
7. Open the 'Customers' tab and tap 'Trial Tester', then tap the bill row.

**Expected:** 'Pending' shows ₹500 before saving. After saving, the Customers tab lists 'Trial Tester' with ₹500 in red, just below Santosh Mane ₹800. The customer screen shows 'Pending' and ₹500. History has one row with the next Shop 1 number (S1/26-27/0002 on fresh demo data), the hint '<today>, Phone stand, OTG adapter' and ₹1,348. The bill shows 'Total' ₹1,348 and 'Includes GST ₹205.62', worked out per line: ₹99.00 on the stand plus ₹106.62 on the adapter. 'Pending' on the bill is ₹500.

**Automated:** supabase/tests/sales.test.sql; packages/shared/src/shared.test.ts

### CU-10 Remind opens WhatsApp (wa.me) with the English reminder pre-filled and never sends by itself
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Trial Tester exists and owes ₹500 (CU-09). WhatsApp is installed and signed in on the test phone. App in English. Signed in as owner in 'Shop 1', or as staff.

1. Open 'Customers', then 'Trial Tester', and tap 'Remind'.
2. Read the WhatsApp chat and message box. Do not tap send.
3. Go back to the app.
4. Repeat for 'Sunita Jadhav'.

**Expected:** WhatsApp opens a chat with the tester's own number (link https://wa.me/91 followed by the number). The message box is pre-filled exactly: 'Hello Trial Tester, you have ₹500 pending. Please pay at your convenience. Thank you, Demo Mobiles'. Nothing is sent until the tester taps send. Back in the app, the customer screen is unchanged and nothing is recorded. For Sunita Jadhav the text reads 'Hello Sunita Jadhav, you have ₹12,500 pending. ...'. WhatsApp may say a demo number is not on WhatsApp; that is expected for demo data.

**Automated:** manual

### CU-11 Marathi reminder; the amount always matches the shop in view and the role
**Who:** both · **Priority:** P2 · **Kind:** localization  
**Before you start:** Demo data unchanged for Santosh Mane (₹800 Shop 1, ₹1,500 Shop 2). WhatsApp installed. Owner signed in.

1. On Home, tap 'EN / मराठी' so the app is in Marathi.
2. Tap the shop name and choose 'सर्व दुकाने' (All shops).
3. Open 'ग्राहक', then 'Santosh Mane', and tap 'आठवण करा'. Read the message without sending, then return.
4. Switch Home to 'Shop 1' and repeat. Then switch to 'Shop 2' and repeat.
5. Sign out ('साइन आउट करा'), sign in as staff (9000000002 / demo-shop-1) and repeat for Santosh Mane.
6. Switch back to EN.

**Expected:** All shops: 'नमस्कार Santosh Mane, आपल्याकडे ₹2,300 बाकी आहेत. कृपया सोयीनुसार लवकर भरावेत. धन्यवाद, Demo Mobiles'. Shop 1 shows ₹800 and Shop 2 shows ₹1,500. Staff get ₹800 only. The amount in the message always equals the big amount on the screen. The customer name and 'Demo Mobiles' are not translated. Marathi stays on after signing out and back in.

**Automated:** manual

### CU-12 Customer without a mobile number: no Remind, explanatory text
**Who:** both · **Priority:** P3 · **Kind:** negative  
**Before you start:** Builder: in Studio (http://localhost:44323), customers table, note Nilesh Kale's phone somewhere private, then set it to NULL. The app has no way to save a customer without a number, so this edit is the only way to test it. Restore the phone afterwards.

1. Open 'Customers' and pull the list down to refresh.
2. Look at Nilesh Kale's row, then tap it.
3. Tap 'Take payment', then tap 'Back'.

**Expected:** The row shows 'Nilesh Kale' and ₹2,100 with an empty hint (no masked number). The customer screen shows no number under the name. Under the amount it says 'No mobile number saved, so no WhatsApp reminder'. The footer has only 'Take payment', with no 'Remind'. Take payment opens normally.

**Automated:** manual

### CU-13 Staff take a part cash payment: balance, history, list order, Home and Money all update
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Sunita Jadhav owes ₹12,500 (unchanged). Staff of Shop 1 signed in (9000000002 / demo-shop-1).

1. Open the 'Money' tab and, under 'Today', note 'Cash in'.
2. Open 'Customers', then 'Sunita Jadhav', and tap 'Take payment'.
3. Read the screen. Type 5000 in 'Amount received', leave 'Cash' chosen, and tap 'Save payment'.
4. Read the customer screen. Go back to the list, then check Home and Money.
5. Sign in as owner (9000000001) in 'Shop 1', and then in 'All shops', and open Sunita Jadhav.

**Expected:** The Take payment screen shows the title 'Take payment', 'Towards Sunita Jadhav' under it and 'Back' at the top right. The 'Amount received' box has ₹ in front and the number keyboard is open. There is an outline button 'Full amount (₹12,500)', and 'How' offers 'Cash' (chosen), 'UPI' and 'Card'. The orange 'Save payment' is at the bottom. On save, the button shows a spinner (label 'Take payment'), then the app returns to Sunita's screen by itself, with no separate 'saved' message. The balance is ₹7,500 in red. The top History row is 'Payment, Cash', today's date, '− ₹5,000'. In the list Sunita (₹7,500) is now second, after Ganesh Patil ₹8,000. Home 'Customers owe you' drops by exactly ₹5,000 (₹62,300 to ₹57,300 on fresh data) and still says 14 customers. Money 'Cash in' for Today rises by exactly ₹5,000. The owner sees ₹7,500 and the payment row in Shop 1 and in All shops.

**Automated:** supabase/tests/customers.test.sql; supabase/tests/money.test.sql

### CU-14 'Full amount' by UPI clears the due and removes Remind
**Who:** staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Rekha Pawar owes ₹4,500 (unchanged). Staff of Shop 1 signed in.

1. Open 'Customers', then 'Rekha Pawar', and tap 'Take payment'.
2. Tap 'Full amount (₹4,500)'.
3. Tap 'UPI', then 'Save payment'.
4. Check the customer screen, the list, Home and Money ('Today').

**Expected:** 'Full amount' fills the box with 4500. After saving, the screen shows 'No pending amount' and ₹0 in normal text. 'Remind' is gone and only 'Take payment' remains. History shows 'Payment, UPI' and '− ₹4,500'. In the list Rekha shows no amount and has moved into the not-owing group (A to Z, after the red rows). Home drops by ₹4,500 and the customer count by 1. Money 'UPI and card in' rises by ₹4,500, and 'Cash in' does not change.

**Automated:** supabase/tests/customers.test.sql; supabase/tests/money.test.sql

### CU-15 Paise and commas: ₹250.50 by Card, then Full amount ₹1,249.50, and '1,000' read as ₹1,000
**Who:** staff · **Priority:** P1 · **Kind:** data  
**Before you start:** Farida Khan owes ₹1,500 and Amol Shinde ₹6,400 (unchanged). Staff of Shop 1 signed in.

1. Open 'Farida Khan' and tap 'Take payment'. Type 250.50, tap 'Card', then 'Save payment'.
2. Tap 'Take payment' again and read the Full amount button. Tap it, keep 'Cash' and tap 'Save payment'.
3. Open 'Amol Shinde' and tap 'Take payment'. Type 1,000 and tap 'Save payment'.
4. Check Money ('Today').

**Expected:** After step 1, Farida shows ₹1,249.50 in red, and History has 'Payment, Card' with '− ₹250.50'. In step 2 the button reads 'Full amount (₹1,249.50)' and fills the box with 1249.50. After saving, the screen shows 'No pending amount' and ₹0, with no paise left over. Amol's '1,000' is saved as ₹1,000, leaving ₹5,400. Money 'UPI and card in' rises by ₹250.50, and 'Cash in' by ₹2,249.50 (₹1,249.50 plus ₹1,000).

**Automated:** packages/shared/src/shared.test.ts; supabase/tests/customers.test.sql

### CU-16 Take payment refuses empty, zero and malformed amounts with 'Enter an amount in rupees'
**Who:** both · **Priority:** P1 · **Kind:** negative  
**Before you start:** Nilesh Kale owes ₹2,100. Signed in as staff, or as owner in 'Shop 1'.

1. Open 'Nilesh Kale' and tap 'Take payment'. Without typing, tap 'Save payment'.
2. Type 0 and tap 'Save payment'.
3. Replace it with 12.345 and tap 'Save payment'.
4. Replace it with 1.2.3 and tap 'Save payment'.
5. Replace it with 100, but do not save.
6. Tap 'Back'. In Marathi, repeat step 1.

**Expected:** In steps 1 to 4, the red text 'Enter an amount in rupees' appears under the box, the box border turns red, the screen stays open and nothing is saved. In step 5 the error disappears as soon as a valid amount is typed. After 'Back', Nilesh still owes ₹2,100, History still says 'No bills or payments yet' and Money is unchanged. In Marathi the error reads 'रक्कम रुपयांमध्ये टाका'.

**Automated:** packages/shared/src/shared.test.ts; supabase/tests/customers.test.sql

### CU-17 Double tap on 'Save payment' records the payment once
**Who:** staff · **Priority:** P1 · **Kind:** data  
**Before you start:** Kiran Deshmukh owes ₹3,700. Staff of Shop 1 signed in.

1. Open 'Kiran Deshmukh' and tap 'Take payment'. Type 1000 and leave 'Cash' chosen.
2. Tap 'Save payment' two or three times as fast as possible.
3. Check the History and Money ('Today').

**Expected:** The button shows a spinner and ignores extra taps. There is exactly one 'Payment, Cash' row with '− ₹1,000'. The balance is ₹2,700, not ₹1,700 or ₹700. Money 'Cash in' rises by ₹1,000 only.

**Automated:** supabase/tests/customers.test.sql

### CU-18 No connection while saving a payment: message, then saving again records it once
**Who:** staff · **Priority:** P1 · **Kind:** data  
**Before you start:** Manisha Gaikwad owes ₹3,300. Staff of Shop 1 signed in. Stay on the Take payment screen between tries: opening a new one starts a new payment.

1. Open 'Manisha Gaikwad' and tap 'Take payment'. Type 1500 and leave 'Cash' chosen.
2. Turn on airplane mode, then tap 'Save payment'.
3. Turn airplane mode off and wait for data to come back.
4. Tap 'Save payment' again.
5. Check the History and Money ('Today').

**Expected:** In step 2 the red text 'No internet connection. Tap save again. It will not be saved twice.' appears above the button. The amount and method stay as typed, and the screen does not close. In step 4 the payment saves and the app returns to Manisha's screen. She shows ₹1,800 with exactly one 'Payment, Cash' row of '− ₹1,500'. Money 'Cash in' rises by ₹1,500 only.

**Automated:** supabase/tests/customers.test.sql

### CU-19 Lost answer, then a changed amount: the first save stands and the change is refused
**Who:** staff · **Priority:** P2 · **Kind:** data  
**Before you start:** Sachin Bhosale owes ₹2,900. Staff of Shop 1 signed in.

1. Open 'Sachin Bhosale' and tap 'Take payment'. Type 1000.
2. Tap 'Save payment' and, within about a second, turn on airplane mode, so the request may reach the server but the answer is lost.
3. If the red no-internet message appears, change the amount to 1500, turn airplane mode off and tap 'Save payment'.
4. Check History.

**Expected:** If the first try reached the server, step 3 shows the red text 'This was already saved, without your last change. Close this and check the stock.' Sachin then shows ₹1,900 with one '− ₹1,000' row. If it did not reach the server, ₹1,500 is saved and he shows ₹1,400 with one '− ₹1,500' row. Two payments must never be recorded. Wording note for the builder: the message says 'check the stock' even on a payment screen.

**Automated:** supabase/tests/customers.test.sql

### CU-20 History is newest first; a bill keeps the pending amount it had when it was made
**Who:** both · **Priority:** P2 · **Kind:** data  
**Before you start:** Trial Tester owes ₹500 (CU-09). Signed in as staff, or as owner in 'Shop 1'.

1. Open 'Trial Tester', tap 'Take payment', type 200, tap 'UPI' and then 'Save payment'.
2. Read the History order.
3. Tap the bill row and read 'Pending'.

**Expected:** The balance is ₹300. History lists 'Payment, UPI', today, '− ₹200' above the bill row (₹1,348). The bill screen still shows 'Pending ₹500', which is what the bill left unpaid when it was made; later payments do not lower it. The current balance is on the customer screen. Note for the owner: 'Send on WhatsApp' from this bill would still say Pending ₹500.

**Automated:** supabase/tests/customers.test.sql

### CU-21 Owner in 'All shops': the payment goes to the shop the customer owes most
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Santosh Mane is unchanged (₹800 Shop 1, ₹1,500 Shop 2). Owner signed in (9000000001 / demo-shop-1).

1. On Home choose 'All shops'. Open 'Customers', then 'Santosh Mane' (₹2,300), and tap 'Take payment'. Type 1000, leave 'Cash' chosen and tap 'Save payment'.
2. Switch Home to 'Shop 2' and open Santosh. Then switch to 'Shop 1' and open Santosh.
3. Switch back to 'All shops'. Take a payment of 600 in cash from Santosh.
4. Check Santosh again in 'Shop 1' and 'Shop 2'. In each shop, open Money ('Today').
5. Sign in as staff (9000000002) and open Santosh Mane.

**Expected:** After step 1, All shops shows ₹1,300. Shop 2 shows ₹500 with 'Payment, Cash − ₹1,000' in History: it was credited to Shop 2, where he owed most. Shop 1 still shows ₹800, with no payment row. After step 3, Shop 1 is now owed more (₹800 against ₹500), so the ₹600 goes to Shop 1. Shop 1 then shows ₹200 with 'Payment, Cash − ₹600', Shop 2 still shows ₹500, and All shops shows ₹700 with both payments in History. Money 'Cash in' for Today rises by ₹1,000 in Shop 2 and by ₹600 in Shop 1. The staff login sees ₹200 and only the ₹600 payment. Note: in All shops, 'Full amount' puts the whole sum on a single shop.

**Automated:** manual

### CU-22 Owner in one shop: the payment goes to that shop even if the customer owes another shop
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Ganesh Patil owes ₹8,000 to Shop 1 and nothing to Shop 2. His bill is not cancelled. Owner signed in, with 'Shop 2' chosen.

1. Open 'Customers', then 'Ganesh Patil'. The screen shows 'No pending amount'.
2. Tap 'Take payment'. Check that there is no 'Full amount' button. Type 1000 and tap 'Save payment'.
3. Read the screen in Shop 2, then in 'Shop 1', then in 'All shops'. Check Home in each.

**Expected:** The payment saves without a warning. Shop 2 shows 'No pending amount' with '-₹1,000' in normal text (a credit) and 'Payment, Cash − ₹1,000' in History. Shop 1 still shows ₹8,000 owed. All shops shows ₹7,000. Home 'Customers owe you' in Shop 2 stays ₹1,500, '1 customer' (credits are not counted). All shops drops by ₹1,000. Money (Shop 2, Today) 'Cash in' rises by ₹1,000. Point this out to the owner: take a payment while viewing the shop that is owed, or in All shops.

**Automated:** supabase/tests/customers.test.sql

### CU-23 Paying more than is owed is accepted and leaves a credit
**Who:** staff · **Priority:** P2 · **Kind:** negative  
**Before you start:** Anita Chavan owes ₹2,500. Staff of Shop 1 signed in.

1. Open 'Anita Chavan' and tap 'Take payment'. Type 3000 and tap 'Save payment'.
2. Check the customer screen, the list, Home and Money ('Today').

**Expected:** The payment saves with no warning; the app does not check it against what is owed. The screen shows 'No pending amount' with '-₹500' in normal text. The list shows no amount for Anita. Home drops by ₹2,500, not ₹3,000, and the customer count by 1. Money 'Cash in' rises by ₹3,000. Confirm with the owner whether overpayment should be blocked.

**Automated:** manual

### CU-24 A customer who never owed anything, paid in 'All shops': refused with a misleading message
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Create 'Trial Paid' as staff: in 'New bill', tap 'Add by name' and add 'Car charger' (₹599). In 'Customer mobile', type a second tester-owned number that is not yet a customer. In 'Customer name (New customer)', type 'Trial Paid'. Tap 'Rest' on 'Cash' so that 'Pending' is ₹0, then tap 'Save, WhatsApp'. Then sign in as owner.

1. On Home choose 'All shops'. Open 'Customers', then 'Trial Paid'.
2. Tap 'Take payment', type 100 and tap 'Save payment'.
3. Tap 'Back'. Switch Home to 'Shop 1' and repeat.

**Expected:** The customer screen shows 'No pending amount', and Take payment has no 'Full amount' button. In All shops, the red text 'This login is not allowed to do that' appears and nothing is saved. The real reason is that he owes no shop, so the app cannot pick one; flag the wording to the builder. In Shop 1 the payment saves and the balance shows '-₹100'.

**Automated:** manual

### CU-25 Leaving Take payment with 'Back' or Android back saves nothing and asks nothing
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Imran Shaikh owes ₹4,100. Signed in as staff, or as owner in 'Shop 1'.

1. Open 'Imran Shaikh' and tap 'Take payment'. Type 500, then tap 'Back'.
2. Tap 'Take payment' again and look at the amount box.
3. Type 500 and use the Android back gesture or button.
4. On the customer screen, use Android back again.

**Expected:** No 'Leave without saving?' question appears; only New bill and Add stock ask it. Each time, the app returns to Imran's screen. Nothing is saved: he still owes ₹4,100 and History says 'No bills or payments yet'. Reopening Take payment shows an empty amount box. The last back returns to the Customers list.

**Automated:** manual

### CU-26 No connection on the Customers list, search and customer screen
**Who:** both · **Priority:** P2 · **Kind:** negative  
**Before you start:** Signed in, and the Customers list has loaded once while online. Vikas More has not been opened since the app started.

1. Turn on airplane mode and type 'Rekha' in the search.
2. Turn airplane mode off and tap 'Try again'.
3. Clear the search. Turn airplane mode on and pull the list down to refresh.
4. Still offline, tap 'Vikas More'.
5. Turn airplane mode off and tap 'Try again'.

**Expected:** In step 1 the list is replaced by 'No internet connection', 'Check the Wi-Fi or mobile data, then try again.' and a 'Try again' button; it never shows an old or unfiltered list. Step 2 shows only Rekha Pawar. In step 3 the spinner stops and the old list stays as it was, with no crash. In step 4 the customer screen (titled 'Customers') shows the same no-internet message and 'Try again', with no amount and no 'Remind' or 'Take payment' buttons. In step 5 the details load: ₹4,800 owed.

**Automated:** manual

### CU-27 Balance that fails to load must never show as ₹0 or 'No pending amount'
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Santosh Mane is unchanged (₹2,300 across shops). Owner signed in.

1. On Home choose 'All shops'. Open the 'Customers' tab and wait for the list.
2. Switch Home to 'Shop 1'. Open 'Customers', then 'Santosh Mane' (₹800), and tap 'Back'.
3. Within the next 30 seconds: on Home choose 'All shops' and turn on airplane mode.
4. Open the 'Customers' tab and tap 'Santosh Mane'.
5. Turn airplane mode off. Go back, then open Santosh again.

**Expected:** Step 4 must not show 'No pending amount' or ₹0 for Santosh, and must not hide 'Remind' as if nothing were owed. It should show 'No internet connection' with 'Try again'. Once back online, ₹2,300 and the correct History appear. Builder note: today the screen only shows an error when the customer's name fails to load, so this may fail. If it does, log it as a bug.

**Automated:** manual

### CU-28 Another phone's payment appears after a pull to refresh
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Two phones. Phone A: staff (9000000002 / demo-shop-1). Phone B: owner (9000000001 / demo-shop-1) in 'Shop 1'. Vikas More owes ₹4,800.

1. On Phone A, open the 'Customers' tab and note Vikas More at ₹4,800.
2. On Phone B, open 'Vikas More', tap 'Take payment', type 1000, tap 'UPI' and then 'Save payment'.
3. On Phone A, pull the Customers list down.
4. On Phone A, open 'Vikas More'.

**Expected:** After the pull, Phone A shows Vikas More at ₹3,800. His screen shows ₹3,800 with 'Payment, UPI' and '− ₹1,000' in History: staff see payments the owner took in their shop. Sending the app to the background for over 30 seconds and bringing it back also refreshes the list.

**Automated:** manual

### CU-29 Customer report is owner only: the icon is hidden from staff and the database refuses them
**Who:** both · **Priority:** P1 · **Kind:** security  
**Before you start:** Owner (9000000001) and staff (9000000002) logins, password demo-shop-1. To open the report as staff: on a development build run 'adb shell am start -a android.intent.action.VIEW -d "mobileshop://customers/report"'; on the web build, open the path /customers/report.

1. As owner, open the 'Customers' tab and tap the report icon at the top right.
2. Tap 'Back'.
3. Sign in as staff and look at the Customers header.
4. As staff, open the report link above.

**Expected:** Step 1 opens the 'Customer report' screen with 'Back' at the top right. In step 3 the staff header has no report icon. In step 4 the screen opens, but after a few seconds shows 'This could not be loaded' and 'Try again. If it keeps happening, tell the shop owner.' No customer names, amounts or counts are ever shown, and 'Try again' gives the same result.

**Automated:** supabase/tests/customer_report.test.sql

### CU-30 Customer report defaults show the seeded sale with its consent state
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** The demo data was loaded within the last month, Ganesh Patil's bill is not cancelled, and no other bills have been made. Owner signed in, in 'Shop 1'.

1. Open 'Customers' and tap the report icon.
2. Read the screen from top to bottom without changing anything.
3. Tap the 'Ganesh Patil' row.

**Expected:** 'When' has 'Last month' chosen (filled blue), with 'Last 3 months' and 'Custom' beside it; there are no From/To fields. 'Product (optional)' has a 'Search by product name' box, and 'Message to send' is empty. The summary line reads '0 can be messaged, 1 skipped, no consent'. There is one row: 'Ganesh Patil', '1 bill, 1 piece', ₹48,250, with 'No marketing consent' in red under the amount. Tapping the row does nothing. The footer has 'Export to sheet'. No cost or profit appears anywhere.

**Automated:** supabase/tests/customer_report.test.sql

### CU-31 Report date ranges: Custom From/To, no future days, empty and reversed ranges
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** The demo data was loaded today, and every test bill (including Trial Tester's from CU-09) was made today. Owner signed in, in 'Shop 1'. 'Customer report' open.

1. Tap 'Custom' and read 'From' and 'To'.
2. Tap 'From' and try to choose a day after today.
3. Set 'From' and 'To' both to yesterday.
4. Set 'To' to yesterday and 'From' to today, so From is after To.
5. Set both to today.
6. Tap 'Last 3 months', then 'Last month'.

**Expected:** In step 1, 'From' and 'To' appear. 'From' is one month before today; on 31 Dec 2026 it shows '1 Dec 2026', because November has no 31st. 'To' shows today, for example '31 Dec 2026'. In step 2, days after today cannot be chosen. Steps 3 and 4 show 'Nobody bought anything in this range', with no warning that From is after To. Step 5 brings back today's rows. Step 6 shows the same rows; both end days count in full, in India time.

**Automated:** supabase/tests/customer_report.test.sql; packages/shared/src/shared.test.ts

### CU-32 Report product filter: search, choose, 'Change' to clear, and spend for that product only
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Trial Tester's bill exists (CU-09) and Ganesh's bill is not cancelled. Owner, 'Shop 1', 'Customer report' open on 'Last month'.

1. In 'Search by product name', type 'A15'.
2. Tap 'Phone A15, 6 GB, 128 GB, blue'.
3. Tap the chosen product row (it shows 'Change').
4. Type 'phone stand' and tap 'Phone stand'.
5. Tap 'Change', then type 'xyz'.
6. Clear the box, type 'back cover' and tap 'Back cover A15'.

**Expected:** Step 1 suggests, A to Z: 'Back cover A15', 'Phone A15, 6 GB, 128 GB, blue' and 'Tempered glass A15'. In step 2 the search box is replaced by the chosen product with 'Change' on the right, and the list shows only 'Ganesh Patil', ₹48,250. In step 3 the filter is removed, the search box returns and both customers are listed again. Step 4 shows only 'Trial Tester', '1 bill, 1 piece', ₹649: only that product's line counts, not the whole ₹1,348 bill. Step 5 shows 'No product found'. Step 6 shows 'Nobody bought anything in this range'.

**Automated:** supabase/tests/customer_report.test.sql

### CU-33 Report follows the shop chosen on Home; rows sorted by tax-inclusive spend
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Trial Tester's Shop 1 bill exists (CU-09). Ganesh's bill is not cancelled and no consent has been set. As owner, make one Shop 2 bill: in 'New bill', choose 'Selling from' 'Shop 2', add 'Phone stand' and type Trial Tester's number in 'Customer mobile' ('Trial Tester' appears). Tap 'Rest' on 'Cash', then 'Save, WhatsApp'.

1. On Home choose 'Shop 1'. Open 'Customers' and tap the report icon. Read the rows and the summary line.
2. Tap 'Back'. Choose 'Shop 2' on Home and open the report again.
3. Tap 'Back'. Choose 'All shops' and open the report again.

**Expected:** Shop 1, highest spend first: 'Ganesh Patil', '1 bill, 1 piece', ₹48,250, then 'Trial Tester', '1 bill, 2 pieces', ₹1,348. The line reads '0 can be messaged, 2 skipped, no consent'. Shop 2: only 'Trial Tester', '1 bill, 1 piece', ₹649. All shops: 'Ganesh Patil' ₹48,250, then 'Trial Tester', '2 bills, 3 pieces', ₹1,997. Spend is the tax-inclusive bill amount. The report screen does not say which shop it covers; it follows the shop chosen on Home.

**Automated:** supabase/tests/customer_report.test.sql

### CU-34 Promotion message only to customers with recorded consent, and only once a message is typed
**Who:** owner · **Priority:** P1 · **Kind:** security  
**Before you start:** Trial Tester's bill exists (Shop 1). Builder: in Studio (http://localhost:44323), customers table, set promo_consent_at to now for Trial Tester only; the app has no screen for recording consent yet. Ganesh Patil has no consent. WhatsApp installed. Owner, 'Shop 1', 'Customer report' on 'Last month'.

1. Before typing anything, read the summary line and both rows. Tap 'Trial Tester'.
2. Type three spaces in 'Message to send' and tap 'Trial Tester'.
3. Clear the box and type 'New covers in stock. 10% off this week at Demo Mobiles.'
4. Tap 'Trial Tester'. Read WhatsApp without sending, then return.
5. Tap 'Ganesh Patil'.

**Expected:** Step 1 shows '1 can be messaged, 1 skipped, no consent'. Trial Tester shows no note, and tapping does nothing. Ganesh shows 'No marketing consent' in red. In step 2 nothing happens, because spaces do not count as a message. In step 3, 'Tap to message' appears in blue under Trial Tester's amount, and Ganesh still shows 'No marketing consent'. In step 4 WhatsApp opens to the tester's number (wa.me link) with exactly that text pre-filled, and nothing is sent automatically. In step 5 nothing opens; a customer without consent can never be messaged from here. Order: Ganesh is above Trial Tester (sorted by spend). MOBILE-DESIGN.md says consented customers come first; confirm the wanted order with the builder.

**Automated:** supabase/tests/customer_report.test.sql

### CU-35 'Export to sheet' writes every matching row to a CSV and opens the share sheet
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Same state as CU-34: Trial Tester has consent, Ganesh does not. Owner, 'Shop 1', 'Last month', no product filter. Google Drive/Sheets or an email app on the phone.

1. Tap 'Export to sheet'.
2. In the Android share sheet, choose Drive (or email it to yourself) and save the file.
3. Open the file in Google Sheets.

**Expected:** The button shows a spinner briefly, then the share sheet opens with a file named like 'customer-report-<digits>.csv'. The sheet has 3 rows. The header is 'Name, Phone, Orders, Pieces, Spent, Last bought, Consent'. Row 2: 'Ganesh Patil', his full 10-digit number, 1, 1, '₹48,250', the demo bill's date as 'D Mon YYYY', 'No'. Row 3: 'Trial Tester', the tester's full number, 1, 2, '₹1,348', today's date (for example '31 Dec 2026'), 'Yes'. '₹48,250' stays in one cell; its comma does not split columns. Customers without consent are included, and the rows match the screen. Phone numbers are not masked: keep the file private and delete it after the trial. Spent is text with ₹, so a sheet sum will not add it as it is.

**Automated:** manual

### CU-36 Export edge cases: empty report, Marathi, dismissed share sheet, no sharing available
**Who:** owner · **Priority:** P3 · **Kind:** negative  
**Before you start:** Owner, 'Customer report' open. Every bill was made today.

1. Choose 'Custom' and set 'From' and 'To' to yesterday ('Nobody bought anything in this range'). Tap 'Export to sheet' and open the file.
2. Switch to मराठी, choose 'गेला महिना' and tap 'शीटमध्ये पाठवा'. Open the file.
3. Tap the export button, then close the share sheet without choosing an app.
4. Builder: open the app in a web browser as owner, go to the Customer report and tap 'Export to sheet'.

**Expected:** Step 1 produces a file with only the header row, and nothing crashes. In step 2 the header stays in English (Name, Phone, ...) and Consent stays Yes/No, but 'Last bought' uses Marathi months (for example '31 डिसें 2026'). In step 3 the app returns to the report with no error message. In step 4 a red message appears above the button, either 'Sharing is not available on this device' or 'Could not create the file' depending on the browser, and the screen keeps working.

**Automated:** manual

### CU-37 Cancelling a bill reverses its due, keeps it in History as 'Cancelled' and drops it from the report (run last)
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Run this after the report cases; it changes demo data. Ganesh Patil owes ₹8,000 to Shop 1 through bill S1/26-27/0001. Owner signed in, in 'Shop 1'.

1. Open 'Customers', then 'Ganesh Patil', and tap the History row 'S1/26-27/0001'.
2. Tap 'Cancel this bill'. In the 'Cancel this bill?' dialog, tap 'Keep bill'.
3. Tap 'Cancel this bill' again, then 'Cancel bill'.
4. Tap 'Back'. Read Ganesh's screen, the list and Home.
5. Open the Customer report ('Last month').

**Expected:** The dialog reads 'Cancel this bill?' and 'The stock goes back and the money is marked as returned.' 'Keep bill' changes nothing. After 'Cancel bill', the bill shows 'Cancelled' in red, and 'Send on WhatsApp', 'Cancel this bill' and the Pending row disappear. Ganesh then shows 'No pending amount' and ₹0, with no 'Remind'. His History row hint starts with 'Cancelled, ' and the row still shows ₹48,250: the bill is cancelled, not deleted. The list shows no amount for him. Home 'Customers owe you' (Shop 1) drops by ₹8,000 and the count by 1. The report no longer lists Ganesh; with seed data only, it shows 'Nobody bought anything in this range'.

**Automated:** supabase/tests/sales.test.sql; supabase/tests/customer_report.test.sql

### CU-38 Marathi across the Customers tab, customer screen, Take payment and report
**Who:** owner · **Priority:** P2 · **Kind:** localization  
**Before you start:** Owner, 'Shop 1'. Trial Tester exists. Someone owes nothing in Shop 1 (for example Rekha Pawar after CU-14). On Home, tap 'EN / मराठी' to switch to Marathi.

1. Open the 'ग्राहक' tab. Read the header and search box, then search 'xyz'.
2. Clear the search and open 'Sunita Jadhav'.
3. Tap 'पेमेंट घ्या' and tap save with the box empty. Then type 100, keep 'रोख' and save.
4. Open a customer who owes nothing in this shop.
5. Tap the report icon and read everything. Tap 'स्वतः निवडा', then type 'xyz' in the product search.
6. Close the app fully and open it again.

**Expected:** Step 1: the tab and title read 'ग्राहक', the search box reads 'नाव किंवा नंबरने शोधा', and 'xyz' gives 'ग्राहक सापडला नाही'. Step 2: 'उधारी' (or 'उधारी, सर्वात जुनी N दिवस'), 'इतिहास', the buttons 'आठवण करा' and 'पेमेंट घ्या', and 'मागे'. Step 3: the title 'पेमेंट घ्या', 'Sunita Jadhav कडून', 'मिळालेली रक्कम', 'पूर्ण रक्कम (₹12,500)', 'कसे' with 'रोख', 'UPI' and 'कार्ड', the button 'पेमेंट सेव्ह करा', and the error 'रक्कम रुपयांमध्ये टाका'. After saving, the History row reads 'पेमेंट, रोख' with a date like '31 डिसें 2026' and '− ₹100'. Step 4: 'उधारी नाही' and ₹0. Step 5: 'ग्राहक अहवाल'; 'कधी' with 'गेला महिना', 'गेले 3 महिने' and 'स्वतः निवडा'; 'पासून' and 'पर्यंत'; 'वस्तू (ऐच्छिक)' and 'वस्तूच्या नावाने शोधा'; 'वस्तू सापडली नाही'; 'पाठवायचा संदेश'; rows like '1 बिल, 2 नग'; 'जाहिरातीसाठी संमती नाही'; the line '<n> जणांना संदेश पाठवता येईल, <m> वगळले, संमती नाही'; and 'शीटमध्ये पाठवा'. Step 6: the app is still in Marathi. Only names, product names, 'UPI', bill numbers and ₹ amounts stay in English, and no Marathi text is cut off.

**Automated:** manual

### CU-39 Dark mode on Customers, customer screen, Take payment and report
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Android Settings > Display > Dark theme on. Signed in as owner (for the report) or staff.

1. Open the 'Customers' tab and scroll the list.
2. Open 'Sunita Jadhav', then 'Take payment'. Tap 'Save payment' with an empty box to show the error.
3. As owner, open the report, tap 'Custom' and open the 'From' date picker. Type a message so that 'Tap to message' shows (if consent is set).
4. Turn dark theme off and check the same screens.

**Expected:** In dark mode the background is dark navy and the text light. Owed amounts, 'No marketing consent' and errors are a readable light red. 'Tap to message', 'Back' and outline buttons are light blue. The chosen option ('Cash', 'Last month') has a light-blue fill with dark text. 'Take payment' and 'Save payment' are orange with dark text. Dividers are visible, the date picker is dark, and status-bar icons are light. In light mode: white background, dark red amounts, blue links. No text or icon disappears against its background in either mode.

**Automated:** manual

### CU-40 Larger text and safe areas: nothing important cut off, actions reachable
**Who:** both · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** Android Settings > Display: Font size and Display size set to the largest. Phone with a notch or gesture bar if available. Signed in as owner.

1. Open the 'Customers' tab and scroll.
2. Open 'Manisha Gaikwad' (or any customer with history) and read the footer.
3. Tap 'Take payment' with the keyboard open.
4. Open the report and tap 'Custom'.
5. Reset the font and display sizes afterwards.

**Expected:** All text grows. List rows get taller and names wrap, while amounts stay fully visible. In the header, the customer name stays on one line and ends with '…' if it is too long. The big amount is fully visible. Footer buttons may wrap their labels but stay side by side and above the gesture or navigation bar. With the keyboard open, 'Amount received', 'Full amount (…)', 'How' and 'Save payment' can all be reached by scrolling. The report's 'Last month', 'Last 3 months' and 'Custom' wrap inside their segments. Nothing sits under the status bar or notch.

**Automated:** manual

### CU-41 TalkBack labels and tap targets in the Customers area
**Who:** both · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** TalkBack on. Signed in as owner. In the report, at least one consented customer and a typed message (as in CU-34).

1. On the 'Customers' tab, move focus across the header, search box and a row.
2. On Take payment, focus the amount box, tap 'Save payment' while it is empty, then focus the 'How' choices.
3. In the report, focus a row without consent and a row that shows 'Tap to message'.
4. With TalkBack off, tap 'Back', the report icon, each 'How' option and the list rows with a fingertip.

**Expected:** The report icon is read as 'Customer report, button' and the search as 'Search by name or number'. A row reads the name, masked number and amount as a button. The amount box is read as 'Amount received', and the error 'Enter an amount in rupees' is announced. 'How' options are read as radio buttons, for example 'Cash, checked'. A row without consent is read as plain text, not a button, and a 'Tap to message' row is a button. Every tap target is easy to hit (at least 48 dp), and neighbouring targets are not triggered by mistake.

**Automated:** manual

### CU-42 Customer screen compared with designs/customer.png
**Who:** both · **Priority:** P3 · **Kind:** ui  
**Before you start:** Open designs/customer.png on a laptop. Signed in. A customer with a bill and a payment exists (for example Trial Tester after CU-20).

1. Open 'Trial Tester' and compare the screen with the picture, top to bottom.
2. Note each difference.

**Expected:** These match the design: the name as the title, 'Pending, oldest N days' (or 'Pending'), the big red amount, a divided History of bills and payments, and 'Remind' (outline) beside 'Take payment' (orange) at the bottom. Known differences in today's code, for the builder and owner to accept or log: the masked number sits under the name instead of at the top right, where 'Back' is. Bill rows show the invoice number (for example 'S1/26-27/0002') rather than 'Bill S1-0412'. No red '₹… pending' appears under each bill amount (the text exists but is unused). Payment amounts show a '− ' sign. There is no preview box of the WhatsApp reminder, and no tab bar on this screen.

**Automated:** manual

### CU-X01 Customer report without internet: a clear message, never an empty or out-of-date list
**Who:** owner · **Priority:** P3 · **Kind:** negative  
**Before you start:** Owner 9000000001, Shop 1.

1. Switch on airplane mode. Customers > tap the Customer report icon.
2. Change When to Last 3 months.
3. Switch airplane mode off and tap Try again.
4. With the report showing, switch airplane mode on, choose Custom and change From.

**Expected:** Offline, the report shows 'No internet connection', 'Check the Wi-Fi or mobile data, then try again.' and Try again. It never shows 'Nobody bought anything in this range' or ₹0. After Try again, the rows load (on a fresh demo: Ganesh Patil, 1 bill, 1 piece, ₹48,250, 'No marketing consent'). After changing the range offline, the previous range's people must not stay on screen as if they were the new range's results. The offline message appears instead; if the old rows stay with no warning, record it.

**Automated:** manual

### CU-X02 Remind and 'Tap to message' when WhatsApp cannot open
**Who:** owner · **Priority:** P3 · **Kind:** negative  
**Before you start:** A test phone with WhatsApp disabled (Settings > Apps > WhatsApp > Disable). For the report part, the builder has set promo_consent_at on Ganesh Patil in Supabase Studio, because the app has no way to record consent. Owner 9000000001, Shop 1.

1. Customers > Sunita Jadhav > tap Remind.
2. Go back. Customers > Customer report icon. Type a message in 'Message to send' and tap Ganesh Patil ('Tap to message').
3. If a browser opened, also disable every browser and repeat both steps (builder).
4. Enable WhatsApp again.

**Expected:** Usually Android opens the wa.me page in the browser, with the reminder or promotion text pre-filled and nothing sent. If no app can open the link, Remind shows red 'WhatsApp could not be opened' under the buttons, and the report shows the same text above the list; it clears on the next tap. The app does not crash.

**Automated:** manual

## SE Settings

### SE-01 Staff never see "Business & shops" in the account sheet
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Local demo data loaded. Signed in as staff 9000000002, password demo-shop-1 (Shop 1).

1. On Home, tap the shop name at the top ("Shop 1").
2. Read every row and button on the "Shop and login" sheet.
3. Close the sheet. Look through Home, Stock, Customers and Money for any way into business or shop settings.

**Expected:** The sheet shows "Demo Staff, Staff", one shop row ("Shop 1", with no "Shop 2" and no "All shops"), and only the "Sign out" and "Close" buttons. There is no "Business & shops" button, and no other screen leads to settings.

**Automated:** manual

### SE-02 Owner opens "Business & shops" and sees the saved details
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in as owner 9000000001, password demo-shop-1. Demo data unchanged.

1. On Home, tap the shop name at the top (for example "Shop 1").
2. Check the rows and buttons on the "Shop and login" sheet.
3. Tap "Business & shops".

**Expected:** The sheet shows "Demo Owner, Owner", the rows "Shop 1", "Shop 2" and "All shops", and the buttons "Business & shops", "Staff", "Sign out" and "Close". After the tap a spinner shows briefly. Then the "Business & shops" screen opens with "Back" at the top right. It has a "Business" section with "Business name" = Demo Mobiles, "GSTIN" = 27AAAAA0000A1Z5, the note "Needed for GST invoices" and a "Save business" button. Below that, "Shops" lists "Shop 1" (with "S1" under it) and "Shop 2" (with "S2"), each with a chevron. No cost, profit or staff details appear.

**Automated:** manual

### SE-03 Settings list every shop, whichever shop is in view
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Signed in as owner 9000000001.

1. Open the shop sheet from Home and tap "Shop 2". The sheet closes and the Home header reads "Shop 2".
2. Open the sheet again and tap "Business & shops". Note the Shops list, then tap "Back".
3. Open the sheet, tap "All shops", then open "Business & shops" again.

**Expected:** "Business & shops" is offered every time. The Shops list always shows "Shop 1" and "Shop 2" in name order, and the business name and GSTIN are the same whichever shop is in view. Coming back does not change the shop shown on Home.

**Automated:** manual

### SE-04 Owner changes the business name
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in as owner 9000000001, on "Business & shops".

1. Clear "Business name" and type Demo Mobiles Pune.
2. Tap "Save business".
3. Tap "Back", then open "Business & shops" again from the shop sheet.

**Expected:** While saving, the button shows a spinner and cannot be tapped. Then "Saved" appears under "Needed for GST invoices". When you reopen the screen, "Business name" shows Demo Mobiles Pune and the GSTIN is still 27AAAAA0000A1Z5. Afterwards set the name back to Demo Mobiles, unless you are running SE-13 next.

**Automated:** supabase/tests/settings.test.sql

### SE-05 Business name cannot be empty
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Owner on "Business & shops". Business name is Demo Mobiles.

1. Clear "Business name" completely and tap "Save business".
2. Type only spaces in "Business name" and tap "Save business".
3. Type the letter D.
4. Tap "Back" and reopen "Business & shops".

**Expected:** After steps 1 and 2, a red "Fill this in" appears under "Business name", the field border turns red, and there is no spinner and no "Saved". After step 3 the error goes away without tapping save. After step 4 the name is still Demo Mobiles, so nothing was saved. If the app check were skipped, the database refuses with the same "Fill this in".

**Automated:** supabase/tests/settings.test.sql

### SE-06 Spaces around the business name are not saved
**Who:** owner · **Priority:** P3 · **Kind:** data  
**Before you start:** Owner on "Business & shops".

1. Set "Business name" to three spaces, then Demo Mobiles, then three spaces.
2. Tap "Save business".
3. Tap "Back" and reopen "Business & shops".

**Expected:** "Saved" appears. After reopening, the field shows Demo Mobiles with no spaces before or after it.

**Automated:** manual

### SE-07 A GSTIN typed in small letters is saved in capitals
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Owner on "Business & shops".

1. Clear "GSTIN" and type 27aaaaa0000a1z5.
2. Tap "Save business".
3. Tap "Back" and reopen "Business & shops".

**Expected:** Letters turn into capitals as you type, so the field shows 27AAAAA0000A1Z5. There is no error and "Saved" appears. After reopening, the GSTIN is 27AAAAA0000A1Z5.

**Automated:** supabase/tests/settings.test.sql; packages/shared/src/shared.test.ts

### SE-08 Badly formed GSTINs are refused with the format message
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Owner on "Business & shops". GSTIN is 27AAAAA0000A1Z5.

1. For each value below, clear "GSTIN", type the value, tap "Save business" and note what happens: a) 27AAAAA0000A1Z (14 characters), b) 27AAAAA0000A1Z55 (16 characters), c) AAAAAAA0000A1Z5 (does not start with 2 digits), d) 27AAAAA0000A1Z- (has a symbol), e) 27AAAAA 0000A1Z5 (space in the middle).
2. Tap "Back" without fixing it, then reopen "Business & shops".

**Expected:** For every value, a red "A GSTIN has 15 letters and numbers" appears under "GSTIN", with no spinner and no "Saved". After reopening, the GSTIN is still 27AAAAA0000A1Z5. The database refuses the same values with the same message.

**Automated:** packages/shared/src/shared.test.ts; supabase/tests/settings.test.sql

### SE-09 Field errors appear after the first save attempt, then update as you type
**Who:** owner · **Priority:** P3 · **Kind:** ui  
**Before you start:** Owner opens "Business & shops" fresh.

1. Change "GSTIN" to 27AAAAA. Do not tap save.
2. Tap "Save business".
3. Keep typing until the GSTIN reads 27AAAAA0000A1Z5.
4. Clear "Business name", change "GSTIN" back to 27AAAAA, and tap "Save business".
5. Tap "Back" to throw the changes away.

**Expected:** Step 1 shows no error yet. Step 2 shows "A GSTIN has 15 letters and numbers". In step 3 the error disappears once the GSTIN is valid, without tapping again. Step 4 shows "Fill this in" under "Business name" and the GSTIN message together, and nothing is saved.

**Automated:** manual

### SE-10 The GSTIN check looks only at the format, so a mistyped GSTIN of the right form is accepted
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Owner on "Business & shops".

1. Change "GSTIN" to 27AAAAA0000A1Z6 (last character changed) and tap "Save business".
2. Change it back to 27AAAAA0000A1Z5 and tap "Save business".

**Expected:** Step 1 is accepted and "Saved" appears. The app only checks for 2 digits followed by 13 letters or numbers. It does not check the GSTIN's check character or its registration. Because the GSTIN goes on every GST invoice, the trial team must compare it with the GST certificate one character at a time. Step 2 shows "Saved".

**Automated:** packages/shared/src/shared.test.ts

### SE-11 An empty GSTIN can be saved, and then GST invoices are refused
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Owner 9000000001 with "Shop 1" in view. Earphones in stock in Shop 1 (4 in the demo data).

1. Open "Business & shops", clear "GSTIN" and tap "Save business".
2. Go back to Home, then tap "New bill" and "Add by name".
3. Type Earphones in "Or type a name or code" and tap the "Earphones" row (₹449, "4 in stock").
4. Under "Type of bill", tap "GST invoice".
5. Leave "Customer mobile" empty and tap "Rest" next to "Cash" (Cash shows 449, Pending ₹0).
6. Tap "Save bill".
7. Tap "Close", then "Leave" in "Leave without saving?".

**Expected:** Step 1 shows "Saved". An empty GSTIN is allowed. Step 6 shows a red message above the total: "The shop's GSTIN is not set, so a GST invoice cannot be made". The bill is not saved and no invoice number is used. Home's "Sold today" does not change, and Earphones still shows 4 in stock in Shop 1.

**Automated:** supabase/tests/settings.test.sql (empty GSTIN clears it); the no_gstin refusal in create_sale is manual

### SE-12 The restored GSTIN and per-line GST appear on a GST invoice
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Owner with "Shop 1" in view and the GSTIN empty (after SE-11). WhatsApp installed. This creates one real bill in the local demo.

1. Open "Business & shops", type 27AAAAA0000A1Z5 in "GSTIN" and tap "Save business".
2. On Home, tap "New bill", then "Add by name", and add "Earphones".
3. Tap "GST invoice", leave "Customer mobile" empty, and tap "Rest" next to "Cash".
4. Check the footer, then tap "Save bill".
5. On "Bill saved", tap "Send on WhatsApp" and pick any chat. Read the message, but do not send it.

**Expected:** Step 1 shows "Saved". The footer shows "Includes GST" ₹68.50 and a total of ₹449. The bill saves with no GSTIN error. "Bill saved" shows the next Shop 1 number (for example S1/26-27/0002), the line "…, Shop 1, Walk-in customer, GST invoice", and "Earphones × 1" at ₹449. WhatsApp opens with the text already filled in and sends nothing on its own. The text includes "*Demo Mobiles*, Shop 1", "GSTIN: 27AAAAA0000A1Z5", "Tax invoice S1/…", "Before GST: ₹380.50", "CGST: ₹34.25", "SGST: ₹34.25" and "*Total: ₹449*". CGST and SGST are each half of the ₹68.50 GST, in whole paise.

**Automated:** packages/shared/src/shared.test.ts; supabase/tests/sales.test.sql

### SE-13 WhatsApp bill and reminder messages use the new business name
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Owner. Business name changed to Demo Mobiles Pune (SE-04). "Shop 1" or "All shops" in view. WhatsApp installed. The demo bill's number is S1/26-27/0001; its year part depends on when the demo was loaded.

1. On Home, tap "See bills" and open Ganesh Patil's bill S1/26-27/0001.
2. Tap "Send on WhatsApp". Read the message, do not send it, and come back.
3. Open the Customers tab, then Ganesh Patil, and tap "Remind". Read the message and do not send it.
4. Set the business name back to Demo Mobiles.

**Expected:** In step 2, WhatsApp opens to Ganesh Patil's saved number with this text filled in: "*Demo Mobiles Pune*, Shop 1", "Bill S1/26-27/0001", "Phone A15, 6 GB, 128 GB, blue × 1: ₹48,250", "*Total: ₹48,250*", "Includes GST ₹7,360.16", "Pending: ₹8,000", "Thank you". In step 3 the text reads "Hello Ganesh Patil, you have ₹8,000 pending. Please pay at your convenience. Thank you, Demo Mobiles Pune". Nothing is sent until you press send. Older bills also show the current name; that is how the app works today.

**Automated:** packages/shared/src/shared.test.ts

### SE-14 Owner edits a shop's name, address and phone
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Owner on "Business & shops". Demo shops have no address or phone yet.

1. Tap "Shop 1".
2. Check the screen.
3. Set "Shop name" to Shop 1 Main Road. In "Address", type MG Road, press Enter, and type Pune. Set "Phone" to 9000000001.
4. Tap "Save shop".
5. Tap the "Shop 1 Main Road" row again.

**Expected:** In step 2 the screen is titled "Shop details" with "Back" at the top. "Shop name" is Shop 1, and "Address" and "Phone" are empty. Below them is "Invoice code" S1 with the note "Fixed once bills are made", and an orange "Save shop" button sits at the bottom. In step 4 a spinner shows, then the app returns to "Business & shops". The row now reads "Shop 1 Main Road" with the address under it in place of "S1". In step 5 all three values are as typed and the invoice code is still S1. Keep these for SE-16 to SE-19, then set the name back to Shop 1 and clear the address and phone.

**Automated:** supabase/tests/settings.test.sql

### SE-15 Shop name cannot be empty
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Owner on "Business & shops".

1. Tap "Shop 2", clear "Shop name" and tap "Save shop".
2. Type only spaces in "Shop name" and tap "Save shop".
3. Tap "Back".

**Expected:** Steps 1 and 2 show a red "Fill this in" under "Shop name". The app stays on "Shop details" with no spinner. After "Back", the list still shows "Shop 2", so nothing was saved.

**Automated:** manual

### SE-16 Clearing the address and phone saves them as empty
**Who:** owner · **Priority:** P2 · **Kind:** data  
**Before you start:** Shop 1 has the address and phone from SE-14.

1. Open the shop. Clear "Address" completely and replace "Phone" with spaces only.
2. Tap "Save shop".
3. Reopen the shop.
4. Type Station Road with spaces before and after it in "Address", save, and reopen.

**Expected:** In step 2 the app goes back to the list, and the row shows the invoice code "S1" again under the name. In step 3 "Address" and "Phone" are both empty. In step 4 the list shows "Station Road", and the field has no spaces before or after it. Clear the address again afterwards.

**Automated:** manual

### SE-17 The invoice code is shown but cannot be changed
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Owner on "Business & shops".

1. Open "Shop 1". Tap, then long-press, the "S1" under "Invoice code".
2. Tap "Back" and open "Shop 2".
3. After renaming Shop 1 (SE-14), open it again.

**Expected:** The invoice code is plain text, not an input box. Tapping it brings up no keyboard, no cursor and no paste option, and the note "Fixed once bills are made" is shown. Shop 2 shows S2. Renaming Shop 1 leaves its code as S1. No screen offers a way to change an invoice code.

**Automated:** manual

### SE-18 Renaming a shop keeps its invoice numbers in sequence
**Who:** owner · **Priority:** P1 · **Kind:** data  
**Before you start:** Shop 1 renamed to Shop 1 Main Road (SE-14) and in view on Home. In "See bills", note the latest Shop 1 invoice number (fresh demo: S1/26-27/0001, or /0002 after SE-12). This creates one bill.

1. Tap "New bill". The subtitle reads "Shop 1 Main Road". Tap "Add by name" and add "Earphones".
2. Leave "Simple bill" selected, tap "Rest" next to "Cash", and tap "Save bill".
3. Check the "Bill saved" screen.
4. Go back to Home, tap "See bills" and open S1/26-27/0001.

**Expected:** In step 3 the invoice number still uses the S1 code and is the next one after the number you noted (for example S1/26-27/0003 after SE-12). It does not restart and does not use a new code. The line reads "…, Shop 1 Main Road, Walk-in customer, Simple bill" at ₹449. In step 4 the old bill keeps S1/26-27/0001 but now shows "Shop 1 Main Road", because bills show the shop's current name.

**Automated:** supabase/tests/sales.test.sql

### SE-19 A renamed shop shows its new name across the app for owner and staff
**Who:** both · **Priority:** P2 · **Kind:** functional  
**Before you start:** Shop 1 renamed to Shop 1 Main Road (SE-14). A second phone, or the option to sign out and sign in again.

1. As the owner, return to Home with that shop in view.
2. Open the shop sheet.
3. Tap "All shops", then "New bill", and look at "Selling from". Then close.
4. Sign in as staff 9000000002, on another phone or after "Sign out".
5. If the staff phone was already signed in, bring the app back to the front or reopen it.

**Expected:** In step 1 the Home header reads "Shop 1 Main Road" without restarting the app. In step 2 the rows are "Shop 1 Main Road", "Shop 2" and "All shops", and the check mark stays on the same shop. In step 3 "Selling from" offers "Shop 1 Main Road" and "Shop 2". In steps 4 and 5 the staff Home header shows "Shop 1 Main Road" and the sheet lists only that shop. Staff still have no "Business & shops" button.

**Automated:** manual

### SE-20 The shop list stays in name order after a rename
**Who:** owner · **Priority:** P3 · **Kind:** ui  
**Before you start:** Owner on "Business & shops".

1. Open "Shop 2", rename it to A Shop and tap "Save shop".
2. Look at the Shops list and at the shop sheet.
3. Rename it back to Shop 2.

**Expected:** "A Shop" moves above "Shop 1" in both lists. The shop in view on Home does not change. After step 3 the order is "Shop 1", "Shop 2" again.

**Automated:** manual

### SE-21 Saving the business with no internet, then again, saves once
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Owner. "Business & shops" opened while online.

1. Turn on airplane mode.
2. Change "Business name" to Demo Mobiles Pune and tap "Save business".
3. Turn airplane mode off, wait for the connection, and tap "Save business" again.
4. Tap "Back" and reopen the screen.

**Expected:** In step 2, after the spinner, a red "No internet connection. Tap save again. It will not be saved twice." appears under the GSTIN note. There is no "Saved", and your typed name stays. In step 3 "Saved" appears. In step 4 the name is Demo Mobiles Pune, saved exactly once. Set it back afterwards.

**Automated:** manual

### SE-22 Saving a shop with no internet, then again, saves once
**Who:** owner · **Priority:** P1 · **Kind:** negative  
**Before you start:** Owner. "Shop details" for Shop 1 opened while online.

1. Turn on airplane mode.
2. Type MG Road in "Address" and tap "Save shop".
3. Turn airplane mode off, wait for the connection, and tap "Save shop" again.

**Expected:** In step 2 the app stays on "Shop details" with your typed values, and a red "No internet connection. Tap save again. It will not be saved twice." appears above "Save shop". In step 3 the app goes back to "Business & shops" once, and the row shows "MG Road". Clear the address afterwards.

**Automated:** manual

### SE-23 Double-tapping a save button saves once and goes back once
**Who:** owner · **Priority:** P2 · **Kind:** functional  
**Before you start:** Owner on "Business & shops".

1. Change "Business name" and tap "Save business" twice quickly.
2. Open "Shop 2", type Station Road in "Address", and tap "Save shop" twice quickly.

**Expected:** In step 1 the button shows a spinner and ignores the second tap, and a single "Saved" appears. In step 2 the app goes back exactly one screen, to "Business & shops", not on to the shop sheet or Home. The row shows "Station Road". Undo both changes afterwards.

**Automated:** manual

### SE-24 Leaving "Shop details" while it is saving
**Who:** owner · **Priority:** P3 · **Kind:** functional  
**Before you start:** Owner. A slow connection helps.

1. Open "Shop 2" and change "Address".
2. Tap "Save shop", then immediately tap "Back" (or press Android back).

**Expected:** The app lands on "Business & shops" and does not jump back another step when the save finishes. The save still completes and the new address shows in the list. Undo it afterwards.

**Automated:** manual

### SE-25 The "Saved" note and error notes clear when you type again
**Who:** owner · **Priority:** P3 · **Kind:** ui  
**Before you start:** Owner on "Business & shops".

1. Save the business successfully so "Saved" shows.
2. Type one letter in "Business name".
3. Turn on airplane mode and tap "Save business" to get the red no-internet note.
4. Type one letter in "GSTIN".
5. On "Shop details", get the same no-internet note, then type in "Address" and tap "Save shop" again.
6. Turn airplane mode off and tap "Back" to throw the changes away.

**Expected:** In step 2 "Saved" disappears. In step 4 the red note disappears. On "Shop details" the red note stays while you type and clears only when "Save shop" is tapped again. That is acceptable.

**Automated:** manual

### SE-26 Opening settings with no internet shows a clear message and recovers
**Who:** owner · **Priority:** P2 · **Kind:** negative  
**Before you start:** Owner. App freshly started while online, so Home is loaded and settings have not been opened yet.

1. Turn on airplane mode, open the shop sheet and tap "Business & shops".
2. Turn airplane mode off, wait for the connection, and tap "Try again".
3. With the list loaded, turn airplane mode on and tap "Shop 2".
4. Turn airplane mode off and tap "Try again".

**Expected:** In step 1, after a spinner, the screen shows "No internet connection", "Check the Wi-Fi or mobile data, then try again." and a "Try again" button. In step 2 both the business form and the Shops list appear. If the spinner keeps turning where the Shops list should be, log a bug: "Try again" reloads only the business details, not the shop list. Switching to another app and back works around it. In step 3 "Shop details" shows the same no-internet message, and in step 4 the form appears.

**Automated:** manual

### SE-27 "Back" and Android back leave without asking and drop unsaved changes
**Who:** owner · **Priority:** P2 · **Kind:** ui  
**Before you start:** Owner on "Business & shops".

1. Change "Business name" to Test without saving, then press Android back.
2. Reopen "Business & shops" and check the name.
3. Open "Shop 1", change "Address" without saving, and tap "Back".
4. Reopen "Shop 1".
5. On "Business & shops", tap "Back".

**Expected:** Neither screen asks "Leave without saving?". By design, only New bill and Add stock ask. Step 1 returns one step, to the "Shop and login" sheet. Step 2 shows Demo Mobiles. Step 3 returns to "Business & shops", and step 4 shows the original address. Step 5 returns to the sheet. Nothing was saved.

**Automated:** manual

### SE-28 Staff who open the settings screen directly still cannot change anything
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Builder. Staff 9000000002 signed in, either in the web version (npm run mobile, then press w) or on Android with adb.

1. Open the settings route directly. Web: go to http://localhost:8081/settings. Expo Go: adb shell am start -a android.intent.action.VIEW -d "exp://<laptop-ip>:8081/--/settings". Development build: -d "mobileshop://settings".
2. If the screen opens, change "Business name" to Hack and tap "Save business".
3. Tap the shop row, change "Shop name" and tap "Save shop".
4. Sign in as owner 9000000001 and open "Business & shops".

**Expected:** Ideally the screen does not open for staff. Today the app does not check the owner role on this route, so it may open. If it does, it lists only "Shop 1" (Shop 2 is hidden by the access rules). "Save business" shows a red "This login is not allowed to do that". "Save shop" shows the same message and stays on the screen. In step 4 the owner still sees Demo Mobiles, 27AAAAA0000A1Z5 and Shop 1, all unchanged. Log the missing owner check in the app as a follow-up.

**Automated:** supabase/tests/settings.test.sql

### SE-29 The settings database access tests pass
**Who:** both · **Priority:** P1 · **Kind:** security  
**Before you start:** Builder. Docker running.

1. Run npm run db:start from the project folder.
2. Run npm run db:test.
3. Find settings.test.sql in the output.

**Expected:** All 12 checks in settings.test.sql pass. They cover: the owner saves the business and the name is stored, the GSTIN is stored in capitals, an empty GSTIN is allowed and clears it, a badly formed GSTIN is refused, a blank name is refused, the owner saves a shop with its address, staff are refused for both the business and a shop, and another business is refused for this shop. The full run ends with no failures.

**Automated:** supabase/tests/settings.test.sql

### SE-30 The invoice code cannot be changed, even from outside the app
**Who:** owner · **Priority:** P2 · **Kind:** security  
**Before you start:** Builder. Local database running. Supabase Studio SQL editor open at http://localhost:54323.

1. Run A: begin; select set_config('request.jwt.claims', json_build_object('sub', (select id from auth.users where email = '9000000001@login.invalid'), 'role', 'authenticated')::text, true); set local role authenticated; select public.save_shop(json_build_object('shopId', (select id from public.shops where invoice_code = 'S1'), 'name', 'Shop 1', 'invoiceCode', 'X1')::jsonb); select name, invoice_code from public.shops order by name; rollback;
2. Run B: the same begin, set_config and set local role lines, then: update public.shops set invoice_code = 'X1' where invoice_code = 'S1'; rollback;

**Expected:** In run A, save_shop succeeds and the select shows Shop 1 with S1 and Shop 2 with S2; the extra invoiceCode is ignored. Run B fails with "permission denied for table shops". Nothing changes.

**Automated:** manual

### SE-31 Settings screens in Marathi
**Who:** owner · **Priority:** P2 · **Kind:** localization  
**Before you start:** Owner on Home.

1. Tap "EN / मराठी" so मराठी is dark.
2. Open the shop sheet and tap "व्यवसाय आणि दुकाने".
3. Clear the business name and tap "व्यवसाय सेव्ह करा". Then type 27AAAAA as the GSTIN and tap it again.
4. Put the values back and save.
5. Open "Shop 1", clear the name and tap "दुकान सेव्ह करा". Then put the name back.
6. Turn on airplane mode and save once more.

**Expected:** The sheet shows "दुकान आणि लॉगिन", "Demo Owner, मालक", "सर्व दुकाने", "व्यवसाय आणि दुकाने", "साइन आउट करा" and "बंद करा". The settings screen shows "व्यवसाय आणि दुकाने", "मागे", "व्यवसाय", "व्यवसायाचे नाव", "GSTIN", "GST इनव्हॉइससाठी लागते", "व्यवसाय सेव्ह करा" and "दुकाने". The errors read "हे भरा" and "GSTIN मध्ये 15 अक्षरे आणि अंक असतात", and a successful save shows "सेव्ह झाले". Shop details shows "दुकानाचा तपशील", "दुकानाचे नाव", "पत्ता", "फोन", "बिल कोड", "बिले झाल्यावर बदलता येत नाही" and "दुकान सेव्ह करा". The offline save shows "इंटरनेट कनेक्शन नाही. पुन्हा सेव्ह करा. ते दोनदा सेव्ह होणार नाही.". The only English left is GSTIN and saved data such as Demo Mobiles, Shop 1 and S1. No Marathi text is cut off.

**Automated:** manual (a missing Marathi line fails the TypeScript check in packages/shared/src/text.ts)

### SE-32 A business name in Marathi saves and shows in the Marathi reminder
**Who:** owner · **Priority:** P3 · **Kind:** localization  
**Before you start:** Owner. "Shop 1" or "All shops" in view. WhatsApp installed.

1. Set "Business name" to डेमो मोबाइल्स and save.
2. Reopen "Business & shops".
3. With the app in Marathi, open the ग्राहक tab, then Ganesh Patil, and tap "आठवण करा". Read the message and do not send it.
4. Set the business name back to Demo Mobiles.

**Expected:** Step 1 shows "सेव्ह झाले". In step 2 the Devanagari name is shown correctly. In step 3 WhatsApp opens with "नमस्कार Ganesh Patil, आपल्याकडे ₹8,000 बाकी आहेत. कृपया सोयीनुसार लवकर भरावेत. धन्यवाद, डेमो मोबाइल्स", with no garbled characters. Nothing is sent automatically.

**Automated:** manual

### SE-33 Settings screens in dark mode
**Who:** owner · **Priority:** P3 · **Kind:** ui  
**Before you start:** Android dark theme on. Owner signed in.

1. Open the shop sheet, then "Business & shops".
2. Clear the name and tap "Save business" to show the error. Put the name back and save to show "Saved".
3. Open "Shop 1" and show the "Fill this in" error.
4. Switch the phone between light and dark while the screen is open.

**Expected:** Backgrounds are dark and text is light. Field borders, the red error text, the "Saved" note, the chevrons, the divider above "Shops", the "Back" link and the label on the orange "Save shop" button are all easy to read. There are no white boxes or flashes. The screen follows the theme change straight away.

**Automated:** manual

### SE-34 Settings screens with larger text
**Who:** owner · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** Android Settings > Display: Font size at the largest and Display size large. Owner signed in.

1. Open the shop sheet, then "Business & shops", then "Shop details", in English and then in Marathi.
2. Open the keyboard on each field.

**Expected:** All text gets bigger. Labels and notes wrap instead of being cut off. Screen titles stay on one line and may end in "…". "Back" stays visible and tappable. The "Save business" label wraps inside its button. You can scroll down to "Shops" and tap both rows. On "Shop details", "Save shop" stays visible above the keyboard and "Fixed once bills are made" wraps. Nothing overlaps, and the notch and gesture bar areas are left clear.

**Automated:** manual

### SE-35 TalkBack and tap targets on the settings screens
**Who:** owner · **Priority:** P3 · **Kind:** accessibility  
**Before you start:** TalkBack on. Owner signed in.

1. Swipe through "Business & shops" and "Shop details".
2. Cause the "Fill this in" and GSTIN errors.
3. Save successfully, then save while offline.

**Expected:** The screen title is read as a heading. Each field reads its label ("Business name", "GSTIN", "Shop name", "Address", "Phone") and its value. "Back", "Save business", "Save shop" and the shop rows are read as buttons, and the rows include the name and the line under it. Field errors are read out when they appear, and the save button is read as busy while saving. Every control is at least 48 dp tall. The "Saved" note and the red no-internet or not-allowed note are not set up to be read out automatically. If TalkBack stays silent for them, log it as an accessibility gap.

**Automated:** manual

### SE-36 Each settings field opens a suitable keyboard
**Who:** owner · **Priority:** P3 · **Kind:** ui  
**Before you start:** Owner on "Business & shops".

1. Tap "Business name", then "GSTIN".
2. Open "Shop 1" and tap "Shop name", "Address" and "Phone".
3. With the keyboard open, tap "Save business" or "Save shop" once.

**Expected:** "Business name" and "Shop name" open the normal keyboard. "GSTIN" opens in capitals with no autocorrect, and typed letters stay capitals even if the keyboard is switched to small letters. "Address" takes several lines, and Enter starts a new line. "Phone" opens the phone keypad. The field you are typing in stays visible above the keyboard. One tap on a save button saves; it does not just close the keyboard.

**Automated:** manual

### SE-X01 A new business name appears on labels
**Who:** owner · **Priority:** P3 · **Kind:** functional  
**Before you start:** Owner 9000000001 with internet.

1. Home > tap the shop name > Business & shops. Change Business name to Demo Mobiles Pune and tap Save business.
2. Stock > Phone stand > Make labels. Look at the preview, then Share PDF.
3. Change Business name back to Demo Mobiles and tap Save business.

**Expected:** After 'Saved', the label preview and PDF show 'Demo Mobiles Pune' next to the price, shortened if the label has no room, with no restart needed. After the name is changed back, labels show 'Demo Mobiles' again. The cost never appears.

**Automated:** supabase/tests/settings.test.sql

## SF Staff

### SF-01 Owner opens the Staff list
**Who:** owner · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo data freshly reloaded. Signed in as owner 9000000001.

1. On Home, tap the shop name, then "Staff".

**Expected:** The "Staff" screen lists "Demo Staff" with "Shop 1, 9000000002" under it. The owner is not in the list. "Add staff" is at the bottom.

**Automated:** manual

### SF-02 Staff have no way to the Staff screens
**Who:** staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Signed in as staff 9000000002.

1. On Home, tap the shop name and read the buttons.
2. Builder: in the browser version, still as staff, open /staff/add, fill every box and tap "Save staff".

**Expected:** Step 1: only "Sign out" and "Close"; no "Staff". Step 2: red "This login is not allowed to do that", and nobody is added.

**Automated:** supabase/tests/staff.test.sql ('staff cannot add staff')

### SF-03 Owner adds a staff member, who signs in
**Who:** owner, then the new staff member · **Priority:** P1 · **Kind:** functional  
**Before you start:** Signed in as owner. A second phone with the app, signed out.

1. Open "Staff", then "Add staff".
2. Type a name, mobile 9000000021, choose "Shop 2" and type the password new-staff-1.
3. Tap "Save staff".
4. On the second phone sign in with 9000000021 and new-staff-1.
5. There, tap the shop name on Home.

**Expected:** Step 3: back on the list, with the new name and "Shop 2, 9000000021". Step 4: Home opens on "Shop 2". Step 5: only "Shop 2" is offered, with no cost or profit anywhere.

**Automated:** supabase/tests/staff.test.sql ('the owner can add staff')

### SF-04 Add staff checks every box
**Who:** owner · **Priority:** P2 · **Kind:** validation  
**Before you start:** On "Add staff", everything empty.

1. Tap "Save staff".
2. Fill everything correctly, but with a password of 7 characters. Tap "Save staff".

**Expected:** Step 1: "Fill this in", "Enter a 10-digit mobile number", "Choose the shop" and "Use 8 to 72 characters". Step 2: only "Use 8 to 72 characters" stays; nothing is saved.

**Automated:** npm test ('passwords: 8 characters or more, and no more than 72 bytes')

### SF-05 A number that already has a login is refused
**Who:** owner · **Priority:** P1 · **Kind:** validation  
**Before you start:** Signed in as owner.

1. Open "Add staff" and fill it in with the mobile number 9000000002.
2. Tap "Save staff".

**Expected:** Red "This number already has a login. If you switched it off, open it in Staff and switch it on." Demo Staff keeps their name, shop and password.

**Automated:** supabase/tests/staff.test.sql ('a number can have only one login')

### SF-06 Adding staff with no internet, then again, saves once
**Who:** owner · **Priority:** P2 · **Kind:** offline  
**Before you start:** "Add staff" filled in correctly with an unused number.

1. Turn airplane mode on and tap "Save staff".
2. Turn airplane mode off and tap "Save staff" again.

**Expected:** Step 1: "No internet connection. Tap save again. It will not be saved twice." Step 2: back on the list, with the person there once.

**Automated:** supabase/tests/staff.test.sql ('the same save twice is fine')

### SF-07 Owner sets a new password
**Who:** owner and staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Owner on one phone, Demo Staff signed in on another.

1. Owner: open "Staff", then "Demo Staff". Type staff-new-2 under "New password" and tap "Set new password".
2. On a third phone or browser, try to sign in as 9000000002 with demo-shop-1, then with staff-new-2.
3. Look at the phone that was already signed in again after an hour.
4. Afterwards set the password back to demo-shop-1.

**Expected:** Step 1: "New password is set. They sign in with it from now on." Step 2: the old password is refused, the new one works. Step 3: it has gone back to Sign in (it can take up to an hour; to stop someone at once, switch the login off).

**Automated:** supabase/tests/staff.test.sql ('the owner can set a staff password')

### SF-08 Switching a login off stops it at once
**Who:** owner and staff · **Priority:** P1 · **Kind:** security  
**Before you start:** Owner on one phone, Demo Staff signed in on another, with a bill half made.

1. Owner: open "Demo Staff", tap "Switch off this login" and then confirm.
2. Staff phone: try to save the bill, then close and open the app.
3. Owner: look at "Bills" for bills Demo Staff made.

**Expected:** Step 1: the box asks "Switch off this login?"; afterwards the title shows "Switched off" and so does the list. Step 2: the bill is refused, then the app says "This login is not linked to a shop. Ask the shop owner to add you." Step 3: old bills are all still there.

**Automated:** supabase/tests/staff.test.sql ('switched off, they see nothing')

### SF-09 Switching a login on again
**Who:** owner and staff · **Priority:** P1 · **Kind:** functional  
**Before you start:** Demo Staff switched off (SF-08).

1. Owner: open "Demo Staff" and tap "Switch on this login".
2. Staff phone: close and open the app.

**Expected:** Step 1: "Switched on", with no question asked. Step 2: Home opens on their shop, with the same password as before.

**Automated:** supabase/tests/staff.test.sql ('switched on again, they see their shop')

### SF-10 Moving staff to another shop, and a new name
**Who:** owner and staff · **Priority:** P2 · **Kind:** functional  
**Before you start:** Demo Staff signed in on a second phone.

1. Owner: open "Demo Staff", change the name, choose "Shop 2" and tap "Save details".
2. Staff phone: close and open the app.
3. Put the name and "Shop 1" back.

**Expected:** Step 1: "Saved". The mobile number is shown but cannot be changed. Step 2: Home shows "Shop 2" and only Shop 2 numbers. Bills made in Shop 1 stay in Shop 1.

**Automated:** supabase/tests/staff.test.sql ('moved staff see only the new shop')

### SF-11 Staff screens in Marathi, dark mode and larger text
**Who:** owner · **Priority:** P3 · **Kind:** looks  
**Before you start:** App in Marathi, phone in dark mode, largest font size.

1. Open the staff list, "Add staff" and one person.

**Expected:** All words are in Marathi, nothing is cut off, and every button can be reached by scrolling.

**Automated:** manual
