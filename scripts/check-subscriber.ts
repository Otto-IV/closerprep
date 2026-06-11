import { supabaseAdmin } from "../lib/supabase";

// Verification helper for the Stripe → subscribers sync.
// Usage: node --env-file=.env.local --import tsx scripts/check-subscriber.ts <email>
// With no email, lists the most recent subscriber rows.

async function main() {
  const email = process.argv[2];

  const query = supabaseAdmin()
    .from("subscribers")
    .select("email, status, stripe_customer_id, current_period_end, updated_at")
    .order("updated_at", { ascending: false })
    .limit(10);

  const { data, error } = email
    ? await query.eq("email", email.trim().toLowerCase())
    : await query;

  if (error) {
    console.error("Query failed:", error.message);
    process.exit(1);
  }

  if (!data || data.length === 0) {
    console.log(
      email ? `No subscriber row for ${email}` : "subscribers table is empty",
    );
  } else {
    console.table(data);
  }
}

main();
