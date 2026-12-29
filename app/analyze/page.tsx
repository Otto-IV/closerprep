"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/app/_components/button";
import { Field, inputClass } from "@/app/_components/field";
import { Notice } from "@/app/_components/notice";
import { PageIntro, PageShell } from "@/app/_components/page-shell";
import { createClient } from "@/lib/supabase/client";
import {
  isEmail,
  MAX_TRANSCRIPT_CHARS,
  MIN_TRANSCRIPT_CHARS,
} from "@/lib/validation";

type Status = "idle" | "submitting" | "error";

const POLL_INTERVAL_MS = 3_000;
const POLL_TIMEOUT_MS = 5 * 60 * 1_000;

export default function AnalyzePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [limitReached, setLimitReached] = useState(false);

  // Signed-in users get their own email filled in and locked, so the report
  // always belongs to the account that paid.
  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        const userEmail = data.user?.email;
        if (userEmail) {
          setSessionEmail(userEmail);
          setEmail(userEmail);
        }
      });
  }, []);

  const submitting = status === "submitting";
  const canSubmit =
    !submitting &&
    isEmail(email) &&
    transcript.trim().length >= MIN_TRANSCRIPT_CHARS &&
    transcript.length <= MAX_TRANSCRIPT_CHARS;

  async function signOut() {
    await createClient().auth.signOut();
    setSessionEmail(null);
    setEmail("");
  }

  function fail(message: string) {
    setErrorMessage(message);
    setStatus("error");
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    setStatus("submitting");
    setErrorMessage("");
    setLimitReached(false);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, transcript }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLimitReached(res.status === 429);
        fail(data.error ?? "Something went wrong.");
        return;
      }
      await openReportWhenDone(data.id);
    } catch {
      fail("Network error. Please try again.");
    }
  }

  // The analysis runs in the background, so ask for its status until it's done.
  // The form stays in "submitting" meanwhile.
  async function openReportWhenDone(id: string) {
    const deadline = Date.now() + POLL_TIMEOUT_MS;
    while (Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
      const res = await fetch(`/api/analyze/${id}`, { cache: "no-store" });
      if (!res.ok) continue;
      const job = await res.json();
      if (job.status === "done") {
        router.push(`/a/${id}`);
        return;
      }
      if (job.status === "error") {
        fail(job.error ?? "Analysis failed. Please try again.");
        return;
      }
    }
    fail("This is taking longer than expected. Please try again.");
  }

  return (
    <PageShell
      action={<span className="eyebrow text-muted">New analysis</span>}
    >
      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-16 sm:py-24">
        <PageIntro
          eyebrow="Analyze a call"
          title="Paste your transcript. We do the rest."
        >
          Plain text, VTT, or SRT all work. You&apos;ll get a graded breakdown
          back in about 90 seconds.
        </PageIntro>

        <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-8">
          {status === "error" ? (
            <Notice>
              <p>{errorMessage}</p>
              {limitReached ? (
                <ButtonLink href="/pricing">See pricing</ButtonLink>
              ) : null}
            </Notice>
          ) : null}

          {sessionEmail ? (
            <Field
              label="Your email"
              htmlFor="email"
              hint="You're signed in. Sign out to use a different email."
            >
              <div className="flex items-center justify-between rounded-lg border border-rule-strong bg-page px-4 py-3 text-[16px] text-ink">
                <span id="email" className="truncate">
                  {sessionEmail}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  disabled={submitting}
                  className="eyebrow ml-3 shrink-0 text-muted transition hover:text-ink disabled:opacity-50"
                >
                  Sign out
                </button>
              </div>
            </Field>
          ) : (
            <Field
              label="Your email"
              htmlFor="email"
              hint="Your first 3 calls are free. We use your email to count them."
            >
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                disabled={submitting}
                className={`${inputClass} text-[16px]`}
              />
            </Field>
          )}

          <Field
            label="Transcript"
            htmlFor="transcript"
            hint="Paste the whole call, start to finish."
          >
            <textarea
              id="transcript"
              required
              rows={14}
              value={transcript}
              onChange={(event) => setTranscript(event.target.value)}
              placeholder="Paste your full sales call transcript here..."
              disabled={submitting}
              className={`${inputClass} resize-y font-mono text-[13px] leading-[1.65]`}
            />
            <div className="eyebrow mt-2 flex justify-between tabular-nums text-muted">
              <span>{lengthHint(transcript.length)}</span>
              <span>{transcript.length.toLocaleString()} chars</span>
            </div>
          </Field>

          <div className="mt-2 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
            <Button type="submit" disabled={!canSubmit} busy={submitting}>
              {submitting ? "Analyzing your call…" : "Analyze the call"}
            </Button>
            {submitting ? (
              <p className="eyebrow text-[12px] text-muted">
                This takes about 90 seconds
              </p>
            ) : null}
          </div>
        </form>
      </section>
    </PageShell>
  );
}

function lengthHint(length: number): string {
  if (length === 0) return "";
  if (length < MIN_TRANSCRIPT_CHARS) return "Paste a bit more of the call";
  if (length > MAX_TRANSCRIPT_CHARS) return "Too long. Paste a single call";
  return "Looks good";
}
