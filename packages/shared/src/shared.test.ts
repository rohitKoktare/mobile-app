import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatRupees } from './money.ts';
import { toMobileNumber } from './phone.ts';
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
