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
  bills/                       bills list (search: number, mobile, IMEI, credit note) and one bill (WhatsApp, Return items, owner cancel); opened from Home
  bills/return                 full screen, confirms before discarding: what comes back, IMEI for phones, reason, pay back
  credit-notes/[id]            one credit note, read-only, WhatsApp; also the Return saved screen
  customers/[id]               a customer: balance, history, Remind and Take payment
  customers/pay                take a payment towards udhaar
  vendors/[id]                 a vendor: balance, bills and payments, Pay vendor (owner only)
  vendors/pay                  pay a vendor towards what is owed
  add-stock/                   full screen, confirms before discarding: vendor, find (camera), item, imei (camera)
  purchase-costs/              owner fills in the cost of bills staff added; opened from Home
  purchases/[id]               one costed vendor bill, read-only, with its photo (owner); from vendors/[id]
  labels                       full screen: price and barcode labels as PDF / PNG; from stock/[id] and Add stock's Saved screen
  settings/                    owner only: business name + GSTIN; push settings/shop (one shop's details)
  staff/                       owner only: staff list, Add staff, and one person; from the account sheet
entry points: New bill and Add stock from Home; shop, sign out and language from the Home header
android back: normal, except the three confirmations above
```

## New bill
One screen, top to bottom: camera, items, Add by name, bill type, customer mobile, Cash / UPI / Card (each
with Rest to fill what is left), Pending. The total and the main button stay at the bottom. Customer and
payment boxes appear once something is on the bill.
Staff may change a line's price on a simple bill but not on a GST invoice; the owner may change both.

## Returns
A bill's screen offers "Return items" (outline; "Send on WhatsApp" stays the one orange button). Staff may
take back accessories from a bill at most 7 days old, in their own shop; phones and older bills need the
owner, and the screen says so instead of showing the button. Nobody may after 30 November following the
bill's financial year (the GST limit for a credit note).
The return screen: what comes back (a count for each accessory line, a tick for each phone, with the IMEI
of the phone brought back, scanned or typed, which must be one of that phone's two IMEIs), a reason (Faulty,
Not wanted, Wrong item, Other), then the money. The value comes off what the customer owes the bill's shop
first; only the rest is paid back, in cash, UPI or card (cash first). The main button names the amount to
pay back, and a confirmation repeats it. Every return makes a credit note with its own number per shop per
financial year (`S1/26-27/C0001`); the bill itself never changes. After saving, the credit note opens with
a large line saying what to hand over ("Give ₹599 in cash to the customer").
Returned items are quiet, not red: the bill shows "Part returned" or "All returned", the count back on each
line, and a Returns list of its credit notes; the Pending line goes away (the real balance is on the
customer). Home shows "Returns today", Money a Returns row, and the customer's history a Return row.
Cancel is for the owner only, in the bill's own month, and never once something came back; after that
month, mistakes are put right with a return.
The bills list searches by bill number, mobile, IMEI or credit-note number; scanning a phone's IMEI opens
the one bill it was sold on, with that phone already picked when Return items opens.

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

## Add stock and bill photos
From a vendor or Already in shop. A vendor bill has three numbered parts: 1. Vendor bill (vendor, bill number,
date, GST bill / Without GST for the owner, and Bill photo), 2. Items, 3. Payment (owner only; staff see that
the owner fills in the cost later). The footer holds only Save stock. (The approved picture shows Bill photo
as a footer button; it moved into part 1 once it had two sources and a preview.)
Bill photo offers Take photo (camera) and From gallery side by side. The picture is turned into a JPEG of at
most 4 million pixels (about 2000 × 2000) before it is kept, so a gallery HEIC, PNG or 50 MP photo is fine
and a tall screenshot of a bill stays readable. Once
attached, a small preview with "Photo added" and Remove photo replaces the two buttons. Staff can attach a
photo but never open one afterwards, because a vendor bill shows what the stock cost.
The owner opens a bill's photo on the Cost not entered screen and on the vendor bill screen (tap a bill in a
vendor's history), behind Show bill photo / Hide bill photo so it costs no data until asked for. A bill saved
without a photo says "No photo of this bill yet" with the same two buttons; once shown, a photo can be
replaced the same way (the old picture stays in storage).

## Stock
The tab lists every product with how many the shop in view holds now (all shops added up for the owner in
all-shops view), the price, and where the rest is ("Shop 2 has 8"). The count turns red with "running low"
at or below the product's limit, or "out of stock" at zero. Search matches a name, our SKU, a scanned
barcode or an IMEI; the blue button opens the camera to scan into the search. All / Phones / Accessories
filters the list; Name / Low stock first sorts it, the second putting what needs reordering at the top,
most urgent (lowest, or out of stock) first, across phones and accessories alike. A product's screen
shows the stock in each shop, the details (price, GST, HSN, code,
barcode, limit), the IMEIs of phones in stock, and recent movements. The last cost shows for the owner
only. The screen is read-only; stock changes through Add stock and sales. Its footer button "Make labels"
opens Labels with that item.

## Labels
For the separate thermal label printer. Opened from an item in Stock (one label) or from Add stock's Saved
screen, which lists every accessory without a maker's barcode with the quantity just added. Top to bottom:
Label size (50 × 25 mm, the default, 38 × 25 or 40 × 30; remembered on the phone), a preview of one label
drawn black on white in both themes, then one row per item (name, code and price; Show / Shown above to pick
which one the preview draws; How many?; Remove), then "Add an item by name or code" (words in any order, as in
Add stock; items already listed are left out). The footer explains the two files and holds Share PNG and
Share PDF on the phone (Download PNG and Download PDF in a browser); both wait until the shop name has loaded,
and only one file is made at a time.
A label carries the name (two lines at most), the selling price, the business name and a Code 128 barcode of
the item's code with the code printed under it; never a cost. The PDF has every label, one per page, each page
exactly the label size, so the printer driver needs no scaling. The PNG is the label in the preview at
300 dpi. On the phone both open the share sheet (save to Files, send to the laptop, or a printer app); in a
browser the PDF opens the print dialog and the PNG downloads. At most 500 labels at a time: the message shows
as soon as the counts add up to more, so a big stock entry is made in several files instead of losing labels.

## Money
Top, for everyone: a cash summary with a Today / This month toggle — sold (with the bill count), cash in,
UPI and card in, and (owner only) money paid out to vendors, all for the shop in view.
Below, owner only: vendors and what the shop owes them, those owed most first, amount in red; search by name
or number. A vendor's screen shows the balance, how old the oldest due is, a history of costed bills (with
what is still owed on each; tap one to open the bill with its items, total and photo) and payments, and a
Pay vendor action. Paying records money out and lowers the balance; cash / UPI / bank. A bill whose cost the
owner has not entered yet is not in the history; it waits on the "Cost not entered" screen until costed.
Expenses and the daily cash close come later (milestone 3).

## Settings (owner only)
Reached from the account sheet (the shop-name button on Home); staff never see the entry. One screen,
"Business & shops": the business name and GSTIN up top, with a save and a "Saved" note on success — the
GSTIN is checked for the 15-character format before saving and is only needed for GST invoices. Below,
a list of the shops; each opens a "Shop details" screen for its name, address and phone. The invoice
code is shown there but locked, with a note that it is fixed once bills are made.

## Staff (owner only)
Reached from the account sheet. The list shows each person's shop and number, those switched off last; owners
are not in it. "Add staff" asks for name, mobile, shop (never guessed when there is more than one) and a
password. Passwords here are shown as typed, because the owner has to tell them to the person.
One person's screen has three parts that save by themselves, each with its own outline button and note:
details, new password, and switching the login off (asks first) or on. Nobody is ever deleted, so old bills
keep their maker. The mobile number is the login and is locked.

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
