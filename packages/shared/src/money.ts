/** Shows whole paise as rupees with Indian grouping: 11820200 is ₹1,18,202. Paise appear only when there are any. */
export function formatRupees(paise: number): string {
  if (!Number.isSafeInteger(paise)) throw new Error(`Money must be whole paise, got ${paise}`);
  const whole = String(Math.trunc(Math.abs(paise) / 100));
  const rest = Math.abs(paise) % 100;
  const lastThree = whole.slice(-3);
  const before = whole.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',');
  const grouped = before ? `${before},${lastThree}` : lastThree;
  return `${paise < 0 ? '-' : ''}₹${grouped}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`;
}
