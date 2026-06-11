import Stripe from "stripe";

// Server-only Stripe client. Lazily built so a missing key fails at request time
// with a clear message rather than at module load / build time.
let cached: Stripe | null = null;

export function stripe(): Stripe {
  if (cached) return cached;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY missing.");
  cached = new Stripe(key);
  return cached;
}
