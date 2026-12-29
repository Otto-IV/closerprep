import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// Creates a Stripe Checkout session for the monthly plan and returns its URL.
// Nobody has to sign in before paying.
export async function POST() {
  const price = process.env.STRIPE_PRICE_ID;
  if (!price) {
    return NextResponse.json(
      { error: "Billing is not configured." },
      { status: 500 },
    );
  }

  try {
    const session = await stripe().checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price, quantity: 1 }],
      customer_email: await signedInEmail(),
      allow_promotion_codes: true,
      success_url: `${SITE_URL}/upgrade/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/pricing`,
    });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Could not create the checkout session:", err);
    return NextResponse.json(
      { error: "Could not start checkout. Please try again." },
      { status: 500 },
    );
  }
}

// Prefills Checkout for signed-in users, so they pay with the email they sign
// in with. For everyone else, Checkout asks for it.
async function signedInEmail(): Promise<string | undefined> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user?.email;
  } catch {
    return undefined;
  }
}
