/** Lightweight check used to enable the sign-in CTA. Not a full RFC validator. */
export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}
