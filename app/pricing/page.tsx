"use client";

import { useState } from "react";
import { Button } from "@/app/_components/button";
import { Notice } from "@/app/_components/notice";
import { HeaderLink, PageIntro, PageShell } from "@/app/_components/page-shell";

const FEATURES = [
  "Unlimited call analyses",
  "Full phase-by-phase breakdown with quoted moments",
  "What to do differently next time, for every call",
  "Cancel anytime",
];

export default function PricingPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startCheckout() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("Could not reach checkout. Please try again.");
    }
    setLoading(false);
  }

  return (
    <PageShell action={<HeaderLink href="/analyze">Analyze a call</HeaderLink>}>
      <section className="mx-auto w-full max-w-2xl px-6 py-16 sm:py-24">
        <PageIntro eyebrow="Pricing" title="CloserPrep Unlimited">
          For people who want feedback on every sales call they run.
        </PageIntro>

        <div className="mt-10 rounded-2xl border border-rule bg-surface p-6 sm:p-8">
          <p className="flex items-baseline gap-2">
            <span className="text-[56px] font-semibold leading-none tracking-[-0.04em] text-ink">
              $39
            </span>
            <span className="text-[15px] text-muted">a month</span>
          </p>

          <ul className="mt-8 flex flex-col text-[15px] leading-[1.6] text-ink-soft">
            {FEATURES.map((feature) => (
              <li key={feature} className="border-t border-rule py-3">
                {feature}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col items-start gap-5">
            {error ? <Notice>{error}</Notice> : null}
            <Button onClick={startCheckout} disabled={loading} busy={loading}>
              {loading ? "Starting checkout…" : "Upgrade"}
            </Button>
            <p className="text-[13px] leading-[1.55] text-muted">
              Checkout is handled by Stripe. After paying, sign in with the same
              email to unlock unlimited analyses.
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
