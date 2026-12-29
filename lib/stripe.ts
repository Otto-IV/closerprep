import Stripe from "stripe";

// Created on first use, so a missing key fails with a clear message when a
// request needs it, not during the build.
let cached: Stripe | null = null;

export function stripe(): Stripe {
  if (cached) return cached;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY missing.");
  cached = new Stripe(key);
  return cached;
}
