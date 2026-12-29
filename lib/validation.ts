// Limits and checks shared by the form and the API, so both apply the same rules.

export const MIN_TRANSCRIPT_CHARS = 200;

// A long call is about 60,000 to 80,000 characters. Anything above this is
// probably a paste error, and it's refused before it costs any tokens.
export const MAX_TRANSCRIPT_CHARS = 100_000;

export const FREE_ANALYSES_PER_EMAIL = 3;

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
