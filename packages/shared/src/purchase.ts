export type PurchaseLine = { quantity: number; costPaise: number; gstRateBp: number };

/**
 * Total of a vendor bill. Cost is for one piece, before GST when the bill has GST.
 * GST is rounded on each line, the same way the finish_purchase database function does it.
 * Give each phone its own line, because the database stores phones one by one.
 */
export function purchaseTotals(lines: PurchaseLine[], withGst: boolean): { taxPaise: number; totalPaise: number } {
  let taxPaise = 0;
  let totalPaise = 0;
  for (const { quantity, costPaise, gstRateBp } of lines) {
    const tax = withGst ? Math.round((quantity * costPaise * gstRateBp) / 10000) : 0;
    taxPaise += tax;
    totalPaise += quantity * costPaise + tax;
  }
  return { taxPaise, totalPaise };
}
