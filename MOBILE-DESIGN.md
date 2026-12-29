# Mobile design

Status: approved. Direction B "Counter", colour B1: soft blue, with orange for the main button and red for
money owed. Pictures of the approved screens are in `designs/`. The values live in
`apps/mobile/src/theme/index.ts`; change them there and here together.

## App read
Field and operations tool for shop owners and counter staff, used one-handed while serving a
customer. Android first-class, iPhone later, laptop dashboard separate. Online only.
Dials: expression 4, motion 2, density 4.

## Navigation
```
tabs (4): Home, Stock, Customers, Money
src/app/
  sign-in                      shown instead of everything else when signed out
  (tabs)/
    index        Home
    stock        Stock         push stock/[id]
    customers    Customers     push customers/[id]
    money        Money         vendor dues now; push vendors/[id]; expenses, cash-closing (milestone 3)
  account                      sheet from the shop name: change shop, sign out, settings (owner)
  new-bill/                    full screen, confirms before discarding: bill (camera), find, line
  bills/                       bills list and one bill (WhatsApp, owner cancel); opened from Home
  customers/[id]               a customer: balance, history, Remind and Take payment
  customers/pay                take a payment towards udhaar
  vendors/[id]                 a vendor: balance, bills and payments, Pay vendor (owner only)
  vendors/pay                  pay a vendor towards what is owed
  add-stock/                   full screen, confirms before discarding: vendor, find (camera), item, imei (camera)
  purchase-costs/              owner fills in the cost of bills staff added; opened from Home
  settings/                    owner only: business name + GSTIN; push settings/shop (one shop's details)
entry points: New bill and Add stock from Home; shop, sign out and language from the Home header
android back: normal, except the two confirmations above
```

## New bill
One screen, top to bottom: camera, items, Add by name, bill type, customer mobile, Cash / UPI / Card (each
with Rest to fill what is left), Pending. The total and the main button stay at the bottom. Customer and
payment boxes appear once something is on the bill.
Staff may change a line's price on a simple bill but not on a GST invoice; the owner may change both.

## Customers
The tab lists everyone, those who owe money first, with the amount in red. A customer's screen shows the
balance, how old the oldest due is, a history of bills and payments, and two actions: Remind (WhatsApp)
and Take payment. Taking a payment records money in and lowers the balance.

## Customer report (owner only)
Reached from an icon button on the Customers tab header; staff never see it. Who bought what in a date
range — Last month / Last 3 months / Custom (From/To day pickers) — with an optional product filter
(search, pick one, "Change" to clear it). Everyone who matches is listed with their orders, pieces and
spend, those who have given marketing consent first; a customer without recorded consent shows "No
marketing consent" instead of an action, and is still counted in the list and the export, but never in
the message. A message box above the list composes one common WhatsApp text; once it has words, consented
customers show "Tap to message" and open WhatsApp with it pre-filled, one at a time, same as Remind. A
line above the list reads "N can be messaged" and, if any were left out, "M skipped, no consent". Export
to sheet writes every matching row (name, phone, orders, pieces, spent, last bought, consent) to a CSV and
opens the phone's share sheet.

## Stock
The tab lists every product with how many the shop in view holds now (all shops added up for the owner in
all-shops view), the price, and where the rest is ("Shop 2 has 8"). The count turns red with "running low"
at or below the product's limit, or "out of stock" at zero. Search matches a name, our SKU, a scanned
barcode or an IMEI; the blue button opens the camera to scan into the search. All / Phones / Accessories
filters the list; Name / Low stock first sorts it, the second putting what needs reordering at the top,
most urgent (lowest, or out of stock) first, across phones and accessories alike. A product's screen
shows the stock in each shop, the details (price, GST, HSN, code,
barcode, limit), the IMEIs of phones in stock, and recent movements. The last cost shows for the owner
only. The screen is read-only; stock changes through Add stock and sales.

## Money
Top, for everyone: a cash summary with a Today / This month toggle — sold (with the bill count), cash in,
UPI and card in, and (owner only) money paid out to vendors, all for the shop in view.
Below, owner only: vendors and what the shop owes them, those owed most first, amount in red; search by name
or number. A vendor's screen shows the balance, how old the oldest due is, a history of costed bills (with
what is still owed on each) and payments, and a Pay vendor action. Paying records money out and lowers the
balance; cash / UPI / bank. A bill whose cost the owner has not entered yet is not in the history; it waits
on the "Cost not entered" screen until costed. Expenses and the daily cash close come later (milestone 3).

## Settings (owner only)
Reached from the account sheet (the shop-name button on Home); staff never see the entry. One screen,
"Business & shops": the business name and GSTIN up top, with a save and a "Saved" note on success — the
GSTIN is checked for the 15-character format before saving and is only needed for GST invoices. Below,
a list of the shops; each opens a "Shop details" screen for its name, address and phone. The invoice
code is shown there but locked, with a note that it is fixed once bills are made.

## Colour
| Use | Light | Dark |
|---|---|---|
| Background | #ffffff | #0f1722 |
| Tint (pressed, selected tab) | #e7f0fa | #1a2636 |
| Text | #1a2738 | #eaf1f8 |
| Quiet text | #526072 | #a5b4c6 |
| Divider | #dae3ed | #2b3b4f |
| Field border | #7f8fa3 | #74869c |
| Blue: links, outline buttons, selected | #3a72ad | #8fbdec |
| Orange: main action, with #1a2738 text | #f7a14b | #f7a14b |
| Red: owed, low stock, errors | #b3261e | #ff9d94 |
| Sales bar: cash / UPI and card / pending | #3a72ad / #9fc3e8 / #b3261e | #5f97d3 / #bcd8f3 / #e5695f |

## Type, spacing, shape
Mukta (400, 600, 700) for English and Marathi. Sizes: today's total 56, titles and New bill 24, rows 18,
buttons 17, body and labels 16, small 14. Text follows the phone's text size setting.
Spacing 4, 8, 12, 16, 20 (screen edge), 32. Corners: fields 10, buttons 14, New bill 18.
Heights: fields and buttons 56, New bill 76, smallest tap target 48.

## Fixed rules
- Blue is the working colour. Orange is only for the one main action on a screen.
- Red is only for money owed, low stock and errors, always with words.
- Lists use thin dividers, not a card for every row.
- Main action sits at the bottom, within thumb reach. Labels always visible on tabs.
- Amounts use tabular figures and Indian grouping (₹1,18,202).
- Every data screen has loading, empty, error and no-connection states.
