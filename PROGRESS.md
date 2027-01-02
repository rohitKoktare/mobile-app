# Progress

Status as of 2027-01-02. Target: billing live in one shop within a month.

This tracks what is built and tested, what is left, and where WhatsApp stands. For *how* things
look and behave see [MOBILE-DESIGN.md](MOBILE-DESIGN.md); for the build order see the plan.

## Where we are
Milestone 1 (stock) and most of milestone 2 (selling) are built and tested on the demo shop.
The app reads the database directly and every save goes through its own atomic database function.
Health right now: database tests 346 pass (13 files), unit tests 22 pass, lint clean, type-check clean.
Each screen below was checked in a browser; checks that write data run on a throwaway test business so
the demo shop stays as it is. Latest round: getting ready for the live server. The app is named Jai Ganesh with its own
icon, the Android build is set up, a cancel that would leave a customer below zero is refused, and
[GO-LIVE.md](GO-LIVE.md) walks through the free live setup, the first owner login and weekly backups.
Before that: staff management, vendor bill photos, label making, and returns with credit notes.

## Done — screens
| Screen | What it does |
|---|---|
| Sign in | Mobile number + password; staff and owner; no self sign-up. |
| Home | Shop in view, today's total, pending total, quick entries to New bill, Add stock, Bills, Purchase costs. |
| Account sheet | Switch shop (owner), change language, sign out, and (owner) open Business & shops. |
| New bill | Scan or find items, simple bill or GST invoice, split payment (cash / UPI / card / due), price edits per the rules. |
| Bills | Bills list with search (number, mobile, IMEI, credit note) and one bill; WhatsApp the bill; owner can cancel in the bill's own month (never delete). |
| Returns + credit note | Take items back on a bill: staff accessories within 7 days, the owner anything; phones need the same IMEI. The value lowers what the customer owes first, the rest is paid back (cash / UPI / card). Each return is a numbered credit note (`S1/26-27/C0001`) with the GST split, sent on WhatsApp. Shown on the bill, Home, Money and the customer. |
| Add stock | Vendor, find/scan item, phones by IMEI and accessories by quantity; staff add with no cost. Bill photo from the camera or the gallery, with a preview. |
| Purchase costs | Owner fills in the cost of bills staff added, so cost and profit stay owner-only. Shows the bill photo, or lets the owner add one. |
| Vendor bill | Owner only: one costed vendor bill with its items, total and photo (add or replace the photo). Opened from a vendor's history. |
| Stock (tab) + item | Stock levels per shop and grand total, low-stock in red, search, Name / Low stock first sort; an item shows stock, IMEIs, and movements. |
| Labels | Price and Code 128 barcode labels at 50 × 25, 38 × 25 or 40 × 30 mm: a PDF with every label (one per page) or a PNG of one. From an item or right after Add stock. |
| Customers (tab) + customer | Customers and what they owe; a customer shows balance, history, Remind and Take payment. |
| Customer report | Owner only: who bought what in a date range (or by product), a common WhatsApp message to consented customers, CSV export. |
| Money (tab) | Cash summary (Today / This month: sold, cash in, UPI and card in, vendor payouts owner-only) + vendor dues. |
| Vendor + Pay vendor | A vendor's balance, costed bills and payments, and paying a vendor (owner only). |
| Settings | Owner only: business name + GSTIN, and each shop's name/address/phone (invoice code locked). |
| Staff | Owner only: add a staff login, change name or shop, set a new password, switch a login off or on. |

## Done — the rules behind them
- Every record carries the business, shop records carry the shop, and row-level security enforces both.
- Cost and profit live in owner-only tables; staff never read them.
- A sale is one function: stock, IMEI status, payment, due and invoice number all succeed or all fail.
- GST is worked out per line, CGST = SGST = half; the same maths runs on the phone and on the server.
- Phones are tracked one unit at a time by IMEI (both IMEIs of a dual-SIM phone); accessories by quantity.
- Money is whole paise. Saves carry a phone-made id, so a repeat after a dropped connection is saved once.
- Taking a payment is one function; it credits the shop chosen, or the shop owed most.
- Bills are cancelled, never deleted; invoice numbers run in sequence per shop per financial year.
- A return is one function: credit note, stock back, due lowered first, then money back. Credit notes are
  never changed or deleted; the GST given back on a line adds up exactly to what the bill charged.
- No cancel once something came back, or once the customer has paid towards the bill since (Return items
  pays that money back instead), and cancel only in the bill's own month.
- English and Marathi throughout; larger text, safe areas, light and dark mode.

## Pending
**Still inside milestone 2 (before go-live)**
- Thermal receipt printing at the counter — needs an Expo development build (does not work in Expo Go);
  Marathi on cheap thermal printers likely has to print as an image. Not started.
- Going live: every step is in [GO-LIVE.md](GO-LIVE.md) (Supabase in Mumbai, the staff function, the first
  owner, the APK through Expo, weekly backups). Needs your Supabase and Expo accounts. The first cloud
  build has not been tried yet, so it may need a fix or two.
- A real-phone trial in one shop with both printers, then the other shops. Labels need one test print on
  the shop's label printer to confirm the size and that its scanner reads them.
- Accountant sign-off on bill formats, HSN codes and used-phone tax treatment, and on credit notes
  (a B2B credit note may need an e-invoice IRN above ₹5 crore turnover; a month with only returns can make
  the B2C total negative).

**Known limits, accepted for now**
- After a new password, a phone already signed in can go on for up to an hour. Switching the login off is instant.
- An owner's own password cannot be changed in the app yet.
- If Android closes the app while the camera or gallery is open (low memory), the photo and the Add stock
  list are lost and must be added again.
- A transparent PNG chosen as a bill photo turns black where it was clear (bills are photos, so rare).
- `react-native-svg` (for labels) pulls in a CSS parser that `npm audit` flags for slowness on huge
  untrusted documents. The app only draws small labels it makes itself, so it is not exposed.

**Dashboard (laptop) — not started**
- `apps/dashboard` (React + Vite) does not exist yet.
- Label printing is now in the phone app (PDF / PNG). The laptop can print those files for now.
- Reports: sales, GST, profit. CSV/Excel import of opening stock and dues.

**Milestone 3 (after go-live)**
- Expenses, daily cash closing, stock transfer between shops, sales and profit reports.

**Milestone 4 and later**
- EMI / finance sales (financer dues kept apart), old-phone exchange (IMEI + seller id, Aadhaar masked),
  repair jobs.
- Sign-up for other businesses (today nobody can self sign-up).

## WhatsApp — status
The approach is tap-to-send: the app opens WhatsApp with the message already written and the person
presses send. No paid WhatsApp API and no automatic sending.

**Working now**
- Bill message — a simple bill or a full GST invoice written out, opened to the customer's number via a
  `wa.me` link. (`billMessage` in shared, `bills/whatsapp.ts`.)
- Credit note — what came back, the GST split and the GSTIN (always, as GST rules ask for a credit note),
  what came off the pending amount and what was paid back. (`creditNoteMessage`, `credit-notes/whatsapp.ts`.)
- Udhaar reminder — a gentle "you have ₹… pending" message to the customer, from their screen.
  (`reminderMessage` in shared, `customers/whatsapp.ts`.)
- Promotions — a common message from the Customer report screen (owner only), tap-to-send to every
  customer who has given recorded consent (`promo_consent_at`); others are shown and exported, but
  never messaged. (`customers/report`.)
- All messages are in English and Marathi and use the shop's own name.

**Reserved but not built yet**
- Hosted bill page. Every sale already has an unguessable `link_token`, but there is no web page to open
  with it, so the bill goes as text only — no link to a shareable bill yet. (The page waits on the dashboard / hosting.)

**Not planned for now**
- Automatic reminders and offers, and the paid WhatsApp Business API — a later step, after go-live.
