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
    money        Money         push vendors/[id], expenses, cash-closing (milestone 3)
  account                      sheet from the shop name: change shop, sign out
  new-bill                     full screen (camera), confirms before discarding
  add-stock                    full screen (camera), confirms before discarding
entry points: New bill and Add stock from Home; shop, sign out and language from the Home header
android back: normal, except the two confirmations above
```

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
