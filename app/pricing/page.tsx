"use client";

import { useState } from "react";

export default function PricingPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function upgrade() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error ?? "Something went wrong. Please try again.");
        setLoading(false);
      }
    } catch {
      setError("Could not reach checkout. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-24 max-w-md px-6">
      <div className="rounded-2xl border border-gray-200 p-8 shadow-sm">
        <h1 className="text-lg font-semibold">CloserPrep Unlimited</h1>
        <p className="mt-1 text-sm text-gray-600">
          For people running their own sales calls who want every call read.
        </p>

        <div className="mt-6 flex items-baseline gap-1">
          <span className="text-4xl font-bold">$39</span>
          <span className="text-sm text-gray-500">/month</span>
        </div>

        <ul className="mt-6 space-y-2 text-sm text-gray-700">
          <li>Unlimited call analyses</li>
          <li>Full phase-by-phase breakdown with quoted moments</li>
          <li>What to do differently next time, every call</li>
          <li>Cancel anytime</li>
        </ul>

        <button
          onClick={upgrade}
          disabled={loading}
          className="mt-8 w-full rounded-md bg-gray-900 px-3 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? "Starting checkout…" : "Upgrade"}
        </button>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <p className="mt-4 text-center text-xs text-gray-500">
          Secure checkout by Stripe. After paying, sign in with the same email to
          unlock unlimited.
        </p>
      </div>
    </div>
  );
}
