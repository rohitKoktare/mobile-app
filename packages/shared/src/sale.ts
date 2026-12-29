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
