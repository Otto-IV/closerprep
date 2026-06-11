import { supabaseAdmin } from "./supabase";
import { normalizeEmail } from "./analyses";

// Stripe subscription statuses that grant unlimited access. Everything else
// (canceled, past_due, unpaid, incomplete...) falls back to the free cap.
const ENTITLED_STATUSES = new Set(["active", "trialing"]);

// True when the email maps to an active/trialing subscription. The /analyze gate
// calls this for the *authenticated* user's email. Fails closed (returns false)
// on error: a DB hiccup should not silently hand out unlimited access.
export async function isEntitled(email: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin()
    .from("subscribers")
    .select("status")
    .eq("email", normalizeEmail(email))
    .maybeSingle();

  if (error) {
    console.error("Entitlement check failed:", error.message);
    return false;
  }
  return !!data && ENTITLED_STATUSES.has(data.status as string);
}

// Upsert from a Stripe webhook. Keyed by normalized email so re-subscribing the
// same email updates the existing row instead of duplicating it.
export async function upsertSubscriber(sub: {
  email: string;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  status: string;
  currentPeriodEnd?: number | null; // unix seconds
}): Promise<void> {
  const { error } = await supabaseAdmin()
    .from("subscribers")
    .upsert(
      {
        email: normalizeEmail(sub.email),
        stripe_customer_id: sub.stripeCustomerId ?? null,
        stripe_subscription_id: sub.stripeSubscriptionId ?? null,
        status: sub.status,
        current_period_end: sub.currentPeriodEnd
          ? new Date(sub.currentPeriodEnd * 1000).toISOString()
          : null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    );

  if (error) throw new Error(`Failed to upsert subscriber: ${error.message}`);
}
