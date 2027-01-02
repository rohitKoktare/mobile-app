import type { TextKey } from '@shop/shared';

import { isOffline } from '@/lib/is-offline';

/** The names the database functions raise, and what to tell the person. */
const known: Record<string, TextKey> = {
  imei_used: 'error.imeiUsed',
  bill_used: 'error.billUsed',
  vendor_exists: 'error.vendorExists',
  barcode_used: 'error.barcodeUsed',
  date_in_future: 'error.dateInFuture',
  already_saved: 'error.alreadySaved',
  paid_too_much: 'error.paidTooMuch',
  customer_needed: 'error.customerNeeded',
  customer_name: 'error.customerName',
  no_gstin: 'error.noGstin',
  not_in_stock: 'error.notInStock',
  not_enough_stock: 'error.notEnoughStock',
  not_allowed: 'error.notAllowed',
  bad_price: 'error.badPrice',
  name_needed: 'error.required',
  bad_gstin: 'error.badGstin',
  total_changed: 'error.amountsChanged',
  refund_changed: 'error.amountsChanged',
  bill_cancelled: 'error.billCancelled',
  too_late: 'error.tooLate',
  has_returns: 'error.hasReturns',
  use_return: 'error.useReturn',
  paid_later: 'error.paidLater',
  ask_owner: 'bill.askOwner',
  no_items: 'ret.pickOne',
  bad_reason: 'ret.pickReason',
  too_many: 'error.tooMany',
  imei_mismatch: 'error.imeiMismatch',
  not_sold: 'error.notSold',
  phone_used: 'error.phoneUsed',
  staff_saved: 'error.staffSaved',
  weak_password: 'error.weakPassword',
  bad_mobile: 'signIn.badMobile',
};

/** Errors that name the item or IMEI they are about. */
const named = ['imei_used', 'not_in_stock', 'not_enough_stock', 'too_many', 'imei_mismatch', 'not_sold'];

export function saveError(error: unknown): { key: TextKey; detail?: string } {
  if (isOffline(error)) return { key: 'error.noAnswer' };
  const { message = '', details } = (error ?? {}) as { message?: string; details?: string | null };
  const key = known[message];
  if (!key) return { key: 'error.notSaved' };
  return { key, detail: named.includes(message) ? (details ?? undefined) : undefined };
}
