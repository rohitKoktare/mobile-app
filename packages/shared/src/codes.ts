/** True for a 15-digit IMEI whose last digit fits the rest, which catches misread and mistyped numbers. */
export function isImei(code: string): boolean {
  if (!/^\d{15}$/.test(code)) return false;
  const sum = [...code].reduce((total, digit, place) => {
    const value = Number(digit) * (place % 2 === 1 ? 2 : 1);
    return total + (value > 9 ? value - 9 : value);
  }, 0);
  return sum % 10 === 0;
}

/** Tidies a scanned or typed code. iPhones report 12-digit barcodes with an extra 0 in front, Android does not. */
export function cleanCode(code: string): string {
  const tidy = code.trim();
  return /^0\d{12}$/.test(tidy) ? tidy.slice(1) : tidy;
}

export function isGstin(text: string): boolean {
  return /^\d{2}[A-Z0-9]{13}$/.test(text);
}
