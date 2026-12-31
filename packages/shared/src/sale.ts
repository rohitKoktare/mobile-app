export type SaleLine = { quantity: number; pricePaise: number; gstRateBp: number };

/**
 * Totals of a bill. Prices include GST. CGST and SGST are equal, worked out on each line,
 * the same way the create_sale database function does it.
 */
export function saleTotals(lines: SaleLine[]) {
  let totalPaise = 0;
  let cgstPaise = 0;
  for (const { quantity, pricePaise, gstRateBp } of lines) {
    const line = quantity * pricePaise;
    totalPaise += line;
    cgstPaise += Math.round((line * gstRateBp) / (2 * (10000 + gstRateBp)));
  }
  const gstPaise = 2 * cgstPaise;
  return { totalPaise, cgstPaise, sgstPaise: cgstPaise, gstPaise, taxablePaise: totalPaise - gstPaise };
}

/** A bill line being returned: how many it had, how many came back before, how many come back now. */
export type ReturnLine = SaleLine & { soldQuantity: number; returnedQuantity: number };

/**
 * Totals of a return, the same way the create_return database function works them out. The GST given back on a
 * line is what the bill charged for the pieces kept before, minus what it would charge for the pieces kept after,
 * so a line returned in any number of steps gives back exactly the GST it was charged.
 */
export function returnTotals(lines: ReturnLine[]) {
  let totalPaise = 0;
  let cgstPaise = 0;
  for (const { quantity, pricePaise, gstRateBp, soldQuantity, returnedQuantity } of lines) {
    if (quantity <= 0) continue;
    const before = soldQuantity - returnedQuantity;
    const kept = saleTotals([{ quantity: before, pricePaise, gstRateBp }]);
    const left = saleTotals([{ quantity: before - quantity, pricePaise, gstRateBp }]);
    totalPaise += kept.totalPaise - left.totalPaise;
    cgstPaise += kept.cgstPaise - left.cgstPaise;
  }
  const gstPaise = 2 * cgstPaise;
  return { totalPaise, cgstPaise, sgstPaise: cgstPaise, gstPaise, taxablePaise: totalPaise - gstPaise };
}

/** What the customer owes the bill's shop comes down first; only the rest is paid back. */
export function returnSplit(totalPaise: number, owedPaise: number) {
  const dueLoweredPaise = Math.min(totalPaise, Math.max(owedPaise, 0));
  return { dueLoweredPaise, refundPaise: totalPaise - dueLoweredPaise };
}

/** The last day for a credit note on a bill of this financial year (CGST Act s.34(2)): "2026-27" gives "2027-11-30". */
export function creditNoteDeadline(financialYear: string): string {
  return `${Number(financialYear.slice(0, 4)) + 1}-11-30`;
}

/** Staff may take back accessories from a bill at most this many days old; everything else needs the owner. */
export const STAFF_RETURN_DAYS = 7;

/** Whole calendar days from one day ("2026-12-24") to a later one. */
export function dayGap(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / (24 * 60 * 60 * 1000));
}

export type BillForReturn = {
  status: 'done' | 'cancelled';
  /** The day the bill was made, in India. */
  soldDay: string;
  financialYear: string;
  creditNotes: number;
  /** Each line: whether it is a phone, and how many pieces can still come back. */
  lines: { phone: boolean; left: number }[];
};

/**
 * What a person may do with a saved bill on this day, the same rules as create_return and cancel_sale.
 * `returnBlock` says why Return items is not offered when something could still come back.
 */
export function billActions(bill: BillForReturn, role: 'owner' | 'staff', today: string) {
  const anyLeft = bill.lines.some((line) => line.left > 0);
  const open = bill.status === 'done' && anyLeft;
  let returnBlock: 'tooLate' | 'askOwner' | null = null;
  if (open && today > creditNoteDeadline(bill.financialYear)) returnBlock = 'tooLate';
  else if (open && role !== 'owner') {
    const accessoryLeft = bill.lines.some((line) => !line.phone && line.left > 0);
    if (dayGap(bill.soldDay, today) > STAFF_RETURN_DAYS || !accessoryLeft) returnBlock = 'askOwner';
  }
  return {
    canReturn: open && returnBlock === null,
    returnBlock: open ? returnBlock : null,
    canCancel:
      role === 'owner' && bill.status === 'done' && bill.creditNotes === 0 && bill.soldDay.slice(0, 7) === today.slice(0, 7),
  };
}
