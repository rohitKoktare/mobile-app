# Progress

Status as of 2026-12-29. Target: billing live in one shop within a month.

This tracks what is built and tested, what is left, and where WhatsApp stands. For *how* things
look and behave see [MOBILE-DESIGN.md](MOBILE-DESIGN.md); for the build order see the plan.

## Where we are
Milestone 1 (stock) and most of milestone 2 (selling) are built and tested on the demo shop.
The app reads the database directly and every save goes through its own atomic database function.
Health right now: database tests 202 pass (9 files), unit tests 11 pass, lint clean, type-check clean,
Android export clean. Each screen below was checked in a browser against the demo data, and the demo
data was restored after any check that wrote to it. Latest round (Stock sort and the Customer report)
is committed and pushed to `origin/master`.

## Done — screens
| Screen | What it does |
|---|---|
| Sign in | Mobile number + password; staff and owner; no self sign-up. |
| Home | Shop in view, today's total, pending total, quick entries to New bill, Add stock, Bills, Purchase costs. |
| Account sheet | Switch shop (owner), change language, sign out, and (owner) open Business & shops. |
| New bill | Scan or find items, simple bill or GST invoice, split payment (cash / UPI / card / due), price edits per the rules. |
| Bills | Bills list and one bill; WhatsApp the bill; owner can cancel (never delete). |
| Add stock | Vendor, find/scan item, phones by IMEI and accessories by quantity; staff add with no cost. |
| Purchase costs | Owner fills in the cost of bills staff added, so cost and profit stay owner-only. |
| Stock (tab) + item | Stock levels per shop and grand total, low-stock in red, search, Name / Low stock first sort; an item shows stock, IMEIs, and movements. |
| Customers (tab) + customer | Customers and what they owe; a customer shows balance, history, Remind and Take payment. |
| Customer report | Owner only: who bought what in a date range (or by product), a common WhatsApp message to consented customers, CSV export. |
| Money (tab) | Cash summary (Today / This month: sold, cash in, UPI and card in, vendor payouts owner-only) + vendor dues. |
| Vendor + Pay vendor | A vendor's balance, costed bills and payments, and paying a vendor (owner only). |
| Settings | Owner only: business name + GSTIN, and each shop's name/address/phone (invoice code locked). |

## Done — the rules behind them
- Every record carries the business, shop records carry the shop, and row-level security enforces both.
- Cost and profit live in owner-only tables; staff never read them.
- A sale is one function: stock, IMEI status, payment, due and invoice number all succeed or all fail.
- GST is worked out per line, CGST = SGST = half; the same maths runs on the phone and on the server.
- Phones are tracked one unit at a time by IMEI (both IMEIs of a dual-SIM phone); accessories by quantity.
- Money is whole paise. Saves carry a phone-made id, so a repeat after a dropped connection is saved once.
- Taking a payment is one function; it credits the shop chosen, or the shop owed most.
- Bills are cancelled, never deleted; invoice numbers run in sequence per shop per financial year.
- English and Marathi throughout; larger text, safe areas, light and dark mode.

## Pending
**Still inside milestone 2 (before go-live)**
- Thermal receipt printing at the counter — needs an Expo development build (does not work in Expo Go);
  Marathi on cheap thermal printers likely has to print as an image. Not started.
- Returns and refunds on a bill (cancel is done; partial return is not).
- A real-phone trial in one shop with both printers, then the other shops.
- Accountant sign-off on bill formats, HSN codes and used-phone tax treatment.

**Dashboard (laptop) — not started**
- `apps/dashboard` (React + Vite) does not exist yet.
- Label printing: QR/barcode generation and batch labels from the laptop (USB label printer).
- Reports: sales, GST, profit. Staff management. CSV/Excel import of opening stock and dues.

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
