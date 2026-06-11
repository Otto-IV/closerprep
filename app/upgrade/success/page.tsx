import Link from "next/link";
import { stripe } from "@/lib/stripe";

// Post-checkout page. Reads the Stripe session to show the exact email the
// subscription is under, so the user signs in with the right one (the weak link
// in an email-keyed model). The webhook is the source of truth for entitlement;
// this page is just confirmation + the nudge to sign in.
export default async function UpgradeSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  let email: string | null = null;
  if (session_id) {
    try {
      const session = await stripe().checkout.sessions.retrieve(session_id);
      email = session.customer_details?.email ?? session.customer_email ?? null;
    } catch {
      // Non-fatal — fall back to generic copy.
    }
  }

  return (
    <div className="mx-auto mt-24 max-w-md px-6 text-center">
      <h1 className="text-2xl font-semibold">You&apos;re in.</h1>
      <p className="mt-3 text-sm text-gray-600">
        {email ? (
          <>
            Your CloserPrep Unlimited subscription is active under{" "}
            <span className="font-medium">{email}</span>. Sign in with that exact
            email to unlock unlimited analyses.
          </>
        ) : (
          <>
            Your CloserPrep Unlimited subscription is active. Sign in with the
            email you paid with to unlock unlimited analyses.
          </>
        )}
      </p>
      <Link
        href={email ? `/login?email=${encodeURIComponent(email)}` : "/login"}
        className="mt-8 inline-block rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white"
      >
        Sign in
      </Link>
    </div>
  );
}
