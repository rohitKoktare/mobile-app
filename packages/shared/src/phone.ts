/** The 10 digits of an Indian mobile number, or null if it is not one. Accepts spaces, +91 and a leading 0. */
export function toMobileNumber(typed: string): string | null {
  const digits = typed.replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/**
 * Staff sign in with a mobile number, not an email. The login service needs an email,
 * so each login is stored under this made-up address. Nothing is ever sent to it.
 */
export function loginEmail(mobileNumber: string): string {
  return `${mobileNumber}@login.invalid`;
}
