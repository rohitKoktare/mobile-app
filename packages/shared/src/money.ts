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

/** Reads typed rupees as whole paise: "11,500" is 1150000. Null when it is not an amount. */
export function parseRupees(typed: string): number | null {
  const match = /^₹?(\d{1,9})(?:\.(\d{1,2}))?$/.exec(typed.replace(/[\s,]/g, ''));
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}
