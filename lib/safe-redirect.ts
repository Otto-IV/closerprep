const FALLBACK = "/analyze";
const BASE = "http://localhost";

// Where to go after sign-in. `next` comes from the URL, so only paths on this
// site are allowed. Browsers read "//evil.com" and "/\evil.com" as other hosts,
// so the value is parsed the way a browser would instead of checking its start.
export function safeNextPath(next: string | null): string {
  if (!next) return FALLBACK;
  let url: URL;
  try {
    url = new URL(next, BASE);
  } catch {
    return FALLBACK;
  }
  if (url.origin !== BASE || url.pathname.startsWith("//")) return FALLBACK;
  return url.pathname + url.search + url.hash;
}
