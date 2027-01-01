import assert from 'node:assert/strict';
import { test } from 'node:test';

import { billMessage, creditNoteMessage } from './message.ts';
import { billActions, creditNoteDeadline, dayGap, returnSplit, returnTotals, saleTotals } from './sale.ts';
import { cleanCode, isGstin, isImei } from './codes.ts';
import {
  code128, code128Patterns, code128Values, fitLines, labelPixels, labelPoints, labelSize, labelsHtml, labelSvg,
  unescapeXml,
} from './label.ts';
import { addMonths, formatDay, todayInIndia } from './dates.ts';
import { formatRupees, parseRupees } from './money.ts';
import { isGoodPassword, toMobileNumber } from './phone.ts';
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

test('Code 128 table: every symbol is 11 modules wide, the stop 13, and no two alike', () => {
  assert.equal(code128Patterns.length, 107);
  const width = (pattern: string) => [...pattern].reduce((sum, digit) => sum + Number(digit), 0);
  code128Patterns.slice(0, 106).forEach((pattern, value) => assert.equal(width(pattern), 11, `value ${value}`));
  assert.equal(width(code128Patterns[106]!), 13);
  assert.equal(new Set(code128Patterns).size, 107);
});

test('Code 128 check character', () => {
  // The worked example for code set B: "Wikipedia" has check value 88.
  assert.deepEqual(code128Values('Wikipedia'), [104, 55, 73, 75, 73, 80, 69, 68, 73, 65, 88, 106]);
  assert.deepEqual(code128Values('A-0001'), [104, 33, 13, 16, 16, 16, 17, 45, 106]);
  // Start B, 6 letters, check and stop: 9 symbols, 6 widths each plus the stop's extra bar.
  assert.equal(code128('A-0001').length, 9 * 6 + 1);
  assert.throws(() => code128('ए-1'));
  assert.throws(() => code128(''));
});

test('label text is fitted into lines', () => {
  assert.deepEqual(fitLines('Silicone cover, Nova 5G', 29, 2), ['Silicone cover, Nova 5G']);
  assert.deepEqual(fitLines('Tempered glass for Phone A15, 6 GB, 128 GB, blue', 20, 2), ['Tempered glass for', 'Phone A15, 6 GB, 12…']);
  assert.deepEqual(fitLines('Supercalifragilistic', 8, 2), ['Supercal', 'ifragil…']);
  assert.deepEqual(fitLines('anything', 0, 2), []);
});

test('labels: one page per copy, at the label size, with text made safe', () => {
  const size = labelSize('38x25');
  assert.equal(size.widthMm, 38);
  assert.equal(labelSize('nonsense').key, '50x25');
  const label = { name: 'Cover <b>&</b>', variant: null, sku: 'A-0001', pricePaise: 29900, shop: 'Shop 1' };
  const svg = labelSvg(label, size);
  assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 38 25">/);
  assert.ok(svg.includes('Cover &lt;b&gt;&amp;&lt;/b&gt;') && !svg.includes('<b>'));
  assert.ok(svg.includes('₹299') && svg.includes('>A-0001<'));
  // A bar for every other width: 9 symbols of 3 bars, plus the stop's 4th bar.
  assert.equal(svg.match(/<rect x="[\d.]+" y=/g)?.length, 28);
  const html = labelsHtml([{ label, copies: 3 }, { label: { ...label, sku: 'A-0002' }, copies: 1 }], size);
  assert.equal(html.match(/class="label"/g)?.length, 4);
  assert.ok(html.includes('@page{size:38mm 25mm;margin:0}'));
  assert.deepEqual(labelPixels(labelSize('50x25')), { width: 591, height: 295 });
  // Whole points, as Android's PDF maker takes them, and the page drawn in the same points.
  assert.deepEqual(labelPoints(labelSize('50x25')), { width: 142, height: 71 });
  assert.deepEqual(labelPoints(size), { width: 108, height: 71 });
  const native = labelsHtml([{ label, copies: 1 }], size, 'pt');
  assert.ok(native.includes('@page{size:108pt 71pt;margin:0}') && native.includes('.label{width:108pt;height:71pt;'));
});

test('labels: the preview gets back the text that was escaped', () => {
  const name = `Men's 6.5" glass & cover <A15>`;
  const svg = labelSvg({ name, variant: null, sku: 'A-0001', pricePaise: 100, shop: 'Sai Mobile & Co' }, labelSize('50x25'));
  const texts = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((match) => unescapeXml(match[1]!));
  assert.ok(texts.some((text) => text.startsWith("Men's 6.5\" glass")), texts.join(' | '));
  assert.ok(texts.includes('Sai Mobile & Co'), texts.join(' | '));
  assert.equal(unescapeXml('&amp;lt;'), '&lt;');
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

test('returns: GST given back is what the bill charged minus what it charges for the pieces kept', () => {
  const cover = { pricePaise: 25000, gstRateBp: 1800, soldQuantity: 3 };
  assert.deepEqual(returnTotals([{ ...cover, quantity: 1, returnedQuantity: 0 }]), {
    totalPaise: 25000, cgstPaise: 1906, sgstPaise: 1906, gstPaise: 3812, taxablePaise: 21188,
  });
  const steps = [0, 1, 2].map((returnedQuantity) => returnTotals([{ ...cover, quantity: 1, returnedQuantity }]).cgstPaise);
  assert.deepEqual(steps, [1906, 1907, 1907]);
  assert.equal(steps[0] + steps[1] + steps[2], saleTotals([{ ...cover, quantity: 3 }]).cgstPaise);
  const dearer = { pricePaise: 39900, gstRateBp: 1800, soldQuantity: 3, quantity: 1 };
  assert.deepEqual([0, 1, 2].map((returnedQuantity) => returnTotals([{ ...dearer, returnedQuantity }]).cgstPaise), [3044, 3043, 3043]);
  assert.equal(returnTotals([{ ...cover, quantity: 0, returnedQuantity: 0 }]).totalPaise, 0);
});

test('returns: however a line comes back, the parts add up to the bill line', () => {
  let seed = 7;
  const next = (n: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % n;
  };
  for (let run = 0; run < 2000; run++) {
    const line = {
      quantity: 1 + next(9),
      pricePaise: 1 + next(5000000),
      gstRateBp: [0, 500, 1200, 1800, 2800][next(5)],
    };
    const whole = saleTotals([line]);
    let returned = 0;
    let total = 0;
    let cgst = 0;
    while (returned < line.quantity) {
      const quantity = 1 + next(line.quantity - returned);
      const part = returnTotals([{ ...line, quantity, soldQuantity: line.quantity, returnedQuantity: returned }]);
      assert.equal(part.cgstPaise, part.sgstPaise);
      total += part.totalPaise;
      cgst += part.cgstPaise;
      returned += quantity;
    }
    assert.deepEqual([total, cgst], [whole.totalPaise, whole.cgstPaise], JSON.stringify(line));
  }
});

test('returns: the due comes down first, the rest is paid back', () => {
  assert.deepEqual(returnSplit(25000, -500), { dueLoweredPaise: 0, refundPaise: 25000 });
  assert.deepEqual(returnSplit(25000, 0), { dueLoweredPaise: 0, refundPaise: 25000 });
  assert.deepEqual(returnSplit(25000, 10000), { dueLoweredPaise: 10000, refundPaise: 15000 });
  assert.deepEqual(returnSplit(25000, 25000), { dueLoweredPaise: 25000, refundPaise: 0 });
  assert.deepEqual(returnSplit(25000, 90000), { dueLoweredPaise: 25000, refundPaise: 0 });
  assert.equal(creditNoteDeadline('2026-27'), '2027-11-30');
  assert.equal(creditNoteDeadline('2027-28'), '2028-11-30');
});

test('returns: who may take items back, and when a bill can be cancelled', () => {
  const bill = {
    status: 'done' as const, soldDay: '2026-12-24', financialYear: '2026-27', creditNotes: 0,
    lines: [{ phone: true, left: 1 }, { phone: false, left: 2 }],
  };
  assert.equal(dayGap('2026-12-24', '2027-01-02'), 9);
  assert.deepEqual(billActions(bill, 'owner', '2026-12-31'), { canReturn: true, returnBlock: null, canCancel: true });
  assert.deepEqual(billActions(bill, 'staff', '2026-12-31'), { canReturn: true, returnBlock: null, canCancel: false });
  // Day 8 is too old for staff; the owner may still, but the month has turned, so no cancel.
  assert.deepEqual(billActions(bill, 'staff', '2027-01-01'), { canReturn: false, returnBlock: 'askOwner', canCancel: false });
  assert.deepEqual(billActions(bill, 'owner', '2027-01-01'), { canReturn: true, returnBlock: null, canCancel: false });
  // Only the phone is left: staff must ask the owner.
  const phoneOnly = { ...bill, creditNotes: 1, lines: [{ phone: true, left: 1 }, { phone: false, left: 0 }] };
  assert.deepEqual(billActions(phoneOnly, 'staff', '2026-12-25'), { canReturn: false, returnBlock: 'askOwner', canCancel: false });
  assert.equal(billActions(phoneOnly, 'owner', '2026-12-25').canCancel, false);
  // After 30 November of the next year nobody may, and nothing left means nothing to offer.
  assert.deepEqual(billActions(bill, 'owner', '2027-12-01'), { canReturn: false, returnBlock: 'tooLate', canCancel: false });
  assert.equal(billActions(bill, 'owner', '2027-11-30').canReturn, true);
  const allBack = { ...bill, creditNotes: 2, lines: [{ phone: true, left: 0 }, { phone: false, left: 0 }] };
  assert.deepEqual(billActions(allBack, 'owner', '2026-12-25'), { canReturn: false, returnBlock: null, canCancel: false });
  assert.deepEqual(billActions({ ...bill, status: 'cancelled' }, 'owner', '2026-12-25'), { canReturn: false, returnBlock: null, canCancel: false });
});

test('WhatsApp credit note text', () => {
  const note = {
    businessName: 'Demo Mobiles', shopName: 'Shop 1', gstin: '27AAAAA0000A1Z5', noteNumber: 'S1/26-27/C0001',
    day: '2027-01-02', againstNumber: 'S1/26-27/0002', againstDay: '2026-12-29', buyer: null,
    lines: [{ description: 'Silicone cover', imei: null, hsn: '3926', quantity: 1, totalPaise: 25000 }],
    taxablePaise: 21188, cgstPaise: 1906, sgstPaise: 1906, totalPaise: 25000,
    dueLoweredPaise: 10000, refundPaise: 15000, refundMethod: 'cash' as const,
  };
  const en = creditNoteMessage('en', note);
  for (const part of ['GSTIN: 27AAAAA0000A1Z5', 'Credit note S1/26-27/C0001', 'Against bill S1/26-27/0002', 'Silicone cover × 1: ₹250',
    'HSN 3926', 'Before GST: ₹211.88', 'CGST: ₹19.06', 'SGST: ₹19.06', '*Total returned: ₹250*',
    'Taken off your pending amount: ₹100', 'Paid back, Cash: ₹150'])
    assert.ok(en.includes(part), part);
  const mr = creditNoteMessage('mr', { ...note, dueLoweredPaise: 25000, refundPaise: 0, refundMethod: null, buyer: { name: 'Asha', gstin: null } });
  for (const part of ['क्रेडिट नोट S1/26-27/C0001', 'मूळ बिल S1/26-27/0002', 'Asha', 'तुमच्या उधारीतून कमी केले: ₹250']) assert.ok(mr.includes(part), part);
  assert.ok(!mr.includes('परत दिले'));
});

test('passwords: 8 characters or more, and no more than 72 bytes', () => {
  assert.equal(isGoodPassword('1234567'), false);
  assert.equal(isGoodPassword('12345678'), true);
  assert.equal(isGoodPassword('a'.repeat(72)), true);
  assert.equal(isGoodPassword('a'.repeat(73)), false);
  assert.equal(isGoodPassword('प'.repeat(25)), false); // 3 bytes each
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
