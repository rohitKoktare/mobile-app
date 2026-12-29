import assert from 'node:assert/strict';
import { test } from 'node:test';

import { billMessage } from './message.ts';
import { saleTotals } from './sale.ts';
import { cleanCode, isGstin, isImei } from './codes.ts';
import { addMonths, formatDay, todayInIndia } from './dates.ts';
import { formatRupees, parseRupees } from './money.ts';
import { toMobileNumber } from './phone.ts';
import { purchaseTotals } from './purchase.ts';
import { countOf } from './text.ts';

test('rupees use Indian grouping', () => {
  const cases: [number, string][] = [
    [0, '₹0'], [5, '₹0.05'], [99900, '₹999'], [100000, '₹1,000'], [4825000, '₹48,250'],
    [11820200, '₹1,18,202'], [11820250, '₹1,18,202.50'], [1234567800, '₹1,23,45,678'], [-800000, '-₹8,000'],
  ];
  for (const [paise, shown] of cases) assert.equal(formatRupees(paise), shown);
});

test('money that is not whole paise is refused', () => {
  assert.throws(() => formatRupees(10.5));
  assert.throws(() => formatRupees(Number.NaN));
});

test('mobile numbers are cleaned up, others are refused', () => {
  for (const typed of ['9000000001', '+91 90000 00001', '919000000001', '09000000001', '90000-00001'])
    assert.equal(toMobileNumber(typed), '9000000001', typed);
  assert.equal(toMobileNumber('9198765432'), '9198765432');
  for (const typed of ['', '12345', '1234567890', '90000000011', 'abcdefghij'])
    assert.equal(toMobileNumber(typed), null, typed);
});

test('counts use one or many', () => {
  assert.equal(countOf('en', 1, 'customers'), '1 customer');
  assert.equal(countOf('en', 14, 'customers'), '14 customers');
  assert.equal(countOf('mr', 3, 'vendors'), '3 विक्रेते');
});

test('typed rupees become paise', () => {
  const cases: [string, number | null][] = [
    ['11,500', 1150000], ['90', 9000], ['90.5', 9050], ['90.05', 9005], ['₹ 1,18,202', 11820200], ['0', 0],
    ['', null], ['-5', null], ['9.999', null], ['abc', null], ['1.2.3', null],
  ];
  for (const [typed, paise] of cases) assert.equal(parseRupees(typed), paise, typed);
});

test('IMEI check digit', () => {
  assert.equal(isImei('490154203237518'), true);
  for (const code of ['490154203237519', '49015420323751', '8901234567894', 'A-0001', '']) assert.equal(isImei(code), false, code);
});

test('codes and GSTIN', () => {
  assert.equal(cleanCode(' 0012345678905 '), '012345678905');
  assert.equal(cleanCode('8901234567894'), '8901234567894');
  assert.equal(isGstin('27ABCDE1234F1Z5'), true);
  assert.equal(isGstin('27ABCDE1234F1Z'), false);
});

test('days', () => {
  assert.equal(formatDay('2026-12-28', 'en'), '28 Dec 2026');
  assert.equal(formatDay('2026-01-05', 'mr'), '5 जाने 2026');
  // 7 pm in London is already the next day in India
  assert.equal(todayInIndia(new Date('2026-12-28T19:00:00Z')), '2026-12-29');
  assert.equal(addMonths('2026-12-29', -1), '2026-11-29');
  assert.equal(addMonths('2026-12-29', -3), '2026-09-29');
  // 31 March minus a month: February 2026 has no 31st, so it rolls over to 3 March.
  assert.equal(addMonths('2026-03-31', -1), '2026-03-03');
});

test('vendor bill totals match the approved design', () => {
  const lines = [
    { quantity: 1, costPaise: 1150000, gstRateBp: 1800 },
    { quantity: 1, costPaise: 1150000, gstRateBp: 1800 },
    { quantity: 10, costPaise: 9000, gstRateBp: 1800 },
  ];
  assert.deepEqual(purchaseTotals(lines, true), { taxPaise: 430200, totalPaise: 2820200 });
  assert.deepEqual(purchaseTotals(lines, false), { taxPaise: 0, totalPaise: 2390000 });
  assert.deepEqual(purchaseTotals([{ quantity: 3, costPaise: 3333, gstRateBp: 500 }], true), { taxPaise: 500, totalPaise: 10499 });
});

test('bill totals: GST inside the price, CGST equals SGST', () => {
  const lines = [1499900, 29900, 59900].map((pricePaise) => ({ quantity: 1, pricePaise, gstRateBp: 1800 }));
  assert.deepEqual(saleTotals(lines), {
    totalPaise: 1589700, cgstPaise: 121249, sgstPaise: 121249, gstPaise: 242498, taxablePaise: 1347202,
  });
  assert.equal(saleTotals([{ quantity: 2, pricePaise: 10000, gstRateBp: 0 }]).gstPaise, 0);
});

test('WhatsApp bill text', () => {
  const bill = {
    businessName: 'Demo Mobiles', shopName: 'Shop 1', invoiceNumber: 'S1/26-27/0002', day: '2026-12-29', gst: null,
    lines: [{ description: 'Nova 5G', imei: '490154203237518', hsn: '8517', quantity: 1, totalPaise: 1499900 }],
    totalPaise: 1499900, gstPaise: 228798, pendingPaise: 200000,
  };
  const simple = billMessage('en', bill);
  for (const part of ['*Demo Mobiles*, Shop 1', 'Bill S1/26-27/0002', 'IMEI 490154203237518', '*Total: ₹14,999*', 'Includes GST ₹2,287.98', 'Pending: ₹2,000'])
    assert.ok(simple.includes(part), part);
  assert.ok(!simple.includes('HSN') && !simple.includes('CGST'));
  const gst = billMessage('mr', { ...bill, pendingPaise: 0, gst: { gstin: '27AAAAA0000A1Z5', buyerName: 'Asha', buyerGstin: null, taxablePaise: 1271102, cgstPaise: 114399, sgstPaise: 114399 } });
  for (const part of ['GSTIN: 27AAAAA0000A1Z5', 'टॅक्स इनव्हॉइस', 'HSN 8517', 'CGST: ₹1,143.99', 'Asha']) assert.ok(gst.includes(part), part);
  assert.ok(!gst.includes('उधार'));
});
