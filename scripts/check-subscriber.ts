// Shows the stored plan for an email address, or the 10 newest without one.
//   npm run check:subscriber -- [email]
import { supabaseAdmin } from "../lib/supabase/admin";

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
