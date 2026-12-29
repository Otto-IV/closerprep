"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/app/_components/button";
import { Field, inputClass } from "@/app/_components/field";
import { Notice } from "@/app/_components/notice";
import { PageIntro, PageShell } from "@/app/_components/page-shell";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  return (
    <PageShell>
      <section className="mx-auto w-full max-w-2xl px-6 py-16 sm:py-24">
        <Suspense>
          <LoginForm />
        </Suspense>
      </section>
    </PageShell>
  );
}

function LoginForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState(
    params.get("error") === "link"
      ? "That sign-in link was invalid or expired. Request a new one below."
      : "",
  );

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const { error } = await createClient().auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=/analyze`,
      },
    });
    if (error) setError(error.message);
    setStatus(error ? "idle" : "sent");
  }

  if (status === "sent") {
    return (
      <PageIntro eyebrow="Sign in" title="Check your email.">
        We sent a sign-in link to{" "}
        <span className="font-medium text-ink">{email}</span>. Open it on the
        device you want to use.
      </PageIntro>
    );
  }

  return (
    <>
      <PageIntro eyebrow="Sign in" title="Sign in to CloserPrep.">
        Enter the email you paid with and we&apos;ll send you a sign-in link.
        There&apos;s no password.
      </PageIntro>

      <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-8">
        {error ? <Notice>{error}</Notice> : null}
        <Field label="Your email" htmlFor="email">
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className={`${inputClass} text-[16px]`}
          />
        </Field>
        <div>
          <Button
            type="submit"
            disabled={status === "sending"}
            busy={status === "sending"}
          >
            {status === "sending" ? "Sending…" : "Send sign-in link"}
          </Button>
        </div>
      </form>
    </>
  );
}
