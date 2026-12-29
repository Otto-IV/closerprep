import { redirect } from "next/navigation";
import { ButtonLink } from "@/app/_components/button";
import { PageIntro, PageShell } from "@/app/_components/page-shell";
import { stripe } from "@/lib/stripe";

// Stripe sends people here after checkout. Access depends on the webhook, not on
// this page. It only shows which email to sign in with.
export default async function UpgradeSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  if (!session_id) redirect("/pricing");

  const email = await checkoutEmail(session_id);

  return (
    <PageShell>
      <section className="mx-auto w-full max-w-2xl px-6 py-16 sm:py-24">
        <PageIntro eyebrow="Upgrade" title="Thanks for subscribing.">
          {email ? (
            <>
              Your subscription is under{" "}
              <span className="font-medium text-ink">{email}</span>. Sign in
              with that email to unlock unlimited analyses.
            </>
          ) : (
            "Sign in with the email you paid with to unlock unlimited analyses."
          )}
        </PageIntro>
        <div className="mt-10">
          <ButtonLink
            href={
              email ? `/login?email=${encodeURIComponent(email)}` : "/login"
            }
          >
            Sign in
          </ButtonLink>
        </div>
      </section>
    </PageShell>
  );
}

// Returns null if Stripe can't be reached, so a paying customer still gets a
// working page.
async function checkoutEmail(sessionId: string): Promise<string | null> {
  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId);
    return session.customer_details?.email ?? null;
  } catch (err) {
    console.error("Could not load the checkout session:", err);
    return null;
  }
}
