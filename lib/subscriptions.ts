import { supabaseAdmin } from "./supabase/admin";
import { normalizeEmail } from "./analyses";

// Any other status (canceled, past_due, unpaid...) gets the free limit.
const ENTITLED_STATUSES = new Set(["active", "trialing"]);

// Expects the email of a signed-in user. If the lookup fails, the answer is no, so
// a database problem doesn't hand out unlimited access.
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

// One row per email, so someone who subscribes again updates their old row.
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
