"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const params = useSearchParams();
  const linkError = params.get("error") === "link";
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=/analyze`,
        shouldCreateUser: true,
      },
    });
    if (error) {
      setStatus("error");
      setMessage(error.message);
    } else {
      setStatus("sent");
    }
  }

  if (status === "sent") {
    return (
      <div className="mx-auto mt-24 max-w-sm px-6 text-center">
        <h1 className="text-xl font-semibold">Check your email</h1>
        <p className="mt-3 text-sm text-gray-600">
          We sent a sign-in link to <span className="font-medium">{email}</span>.
          Open it on this device to finish signing in. Use the same email you paid
          with.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-24 max-w-sm px-6">
      <h1 className="text-xl font-semibold">Sign in to CloserPrep</h1>
      <p className="mt-2 text-sm text-gray-600">
        Enter your email and we&apos;ll send a one-tap sign-in link. No password.
      </p>
      {linkError && (
        <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          That sign-in link was invalid or expired. Request a new one below.
        </p>
      )}
      <form onSubmit={onSubmit} className="mt-6 space-y-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {status === "sending" ? "Sending…" : "Send sign-in link"}
        </button>
        {status === "error" && (
          <p className="text-sm text-red-600">{message}</p>
        )}
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
