"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Status = "idle" | "submitting" | "error";

export default function AnalyzePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [transcript, setTranscript] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [capped, setCapped] = useState(false);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);

  // Prefill and lock the email for signed-in users so they don't retype it, and
  // so the analysis email always matches their authenticated (paid) email.
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      const e = data.user?.email;
      if (e) {
        setSessionEmail(e);
        setEmail(e);
      }
    });
  }, []);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setSessionEmail(null);
    setEmail("");
  }

  const transcriptChars = transcript.length;
  const canSubmit =
    status !== "submitting" &&
    email.includes("@") &&
    transcript.trim().length > 200;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setStatus("submitting");
    setErrorMsg("");
    setCapped(false);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, transcript }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCapped(res.status === 429 || data.code === "cap");
        setErrorMsg(data.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      // The analysis runs in the background; poll until it is done, then go to
      // the permalink. Keep the button disabled (status stays "submitting").
      await pollUntilDone(data.id);
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  }

  async function pollUntilDone(id: string) {
    const deadline = Date.now() + 5 * 60 * 1000; // 5 min ceiling
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 3000));
      const res = await fetch(`/api/analyze/${id}`, { cache: "no-store" });
      if (!res.ok) continue; // transient; keep polling
      const { status: jobStatus, error } = await res.json();
      if (jobStatus === "done") {
        router.push(`/a/${id}`);
        return;
      }
      if (jobStatus === "error") {
        setErrorMsg(error ?? "Analysis failed. Please try again.");
        setStatus("error");
        return;
      }
    }
    setErrorMsg("This is taking longer than expected. Please try again.");
    setStatus("error");
  }

  return (
    <main className="flex flex-1 flex-col">
      <header className="border-b border-rule">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-[16px] font-semibold tracking-[-0.01em] text-ink"
          >
            closerprep<span className="text-accent">.</span>
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            New analysis
          </span>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-16 sm:py-24">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          Analyze a call
        </p>
        <h1 className="mt-6 text-[36px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[48px] sm:leading-[1.02]">
          Paste your transcript. We do the rest.
        </h1>
        <p className="mt-6 max-w-[34rem] text-[16px] leading-[1.65] text-ink-soft sm:text-[17px]">
          Plain text, VTT, or SRT all work. You&apos;ll get a graded breakdown back
          in about 90 seconds.
        </p>

        {status === "error" ? (
          <div className="mt-10 flex flex-col gap-3 rounded-lg border border-warn/30 bg-warn-soft px-4 py-3 text-[14px] leading-[1.55] text-ink">
            <div className="flex gap-3">
              <span className="mt-0.5 inline-block h-4 w-1 shrink-0 rounded-sm bg-warn" />
              <span>{errorMsg}</span>
            </div>
            {capped ? (
              <Link
                href="/pricing"
                className="group ml-4 inline-flex w-fit items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-accent-hover"
              >
                See pricing
                <span className="transition group-hover:translate-x-0.5">→</span>
              </Link>
            ) : null}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-8">
          {sessionEmail ? (
            <Field
              label="Your email"
              htmlFor="email"
              hint="Reports save to your account. Sign out to use a different email."
            >
              <div className="flex items-center justify-between rounded-lg border border-rule-strong bg-page px-4 py-3 text-[16px] text-ink">
                <span className="truncate">{sessionEmail}</span>
                <button
                  type="button"
                  onClick={signOut}
                  disabled={status === "submitting"}
                  className="ml-3 shrink-0 font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition hover:text-ink disabled:opacity-50"
                >
                  Sign out
                </button>
              </div>
            </Field>
          ) : (
            <Field
              label="Your email"
              htmlFor="email"
              hint="We save your report to this email so you can come back to it. Your first 3 calls are free."
            >
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={status === "submitting"}
                className="w-full rounded-lg border border-rule-strong bg-surface px-4 py-3 text-[16px] outline-none transition placeholder:text-muted-soft focus:border-accent focus:ring-2 focus:ring-accent/15 disabled:bg-page disabled:text-muted"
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
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste your full sales call transcript here..."
              disabled={status === "submitting"}
              className="w-full resize-y rounded-lg border border-rule-strong bg-surface px-4 py-3 font-mono text-[13px] leading-[1.65] outline-none transition placeholder:text-muted-soft focus:border-accent focus:ring-2 focus:ring-accent/15 disabled:bg-page disabled:text-muted"
            />
            <div className="mt-2 flex justify-between font-mono text-[11px] uppercase tracking-[0.18em] tabular-nums text-muted">
              <span>
                {transcriptChars < 200 && transcriptChars > 0
                  ? "A bit more. At least a few hundred characters."
                  : transcriptChars === 0
                  ? ""
                  : "Looks good"}
              </span>
              <span>{transcriptChars.toLocaleString()} chars</span>
            </div>
          </Field>

          <div className="mt-2 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
            <button
              type="submit"
              disabled={!canSubmit}
              className="group inline-flex items-center gap-2.5 rounded-full bg-accent px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_8px_24px_-12px_rgba(31,68,255,0.55)] transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-rule-strong disabled:text-muted disabled:shadow-none"
            >
              {status === "submitting" ? "Analyzing your call…" : "Analyze the call"}
              {status === "submitting" ? null : (
                <span className="transition group-hover:translate-x-0.5">→</span>
              )}
            </button>
            {status === "submitting" ? (
              <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-muted">
                Reading your transcript
                <span className="ml-1 inline-block animate-pulse">…</span>
                <span className="mx-2 text-rule-strong">·</span>
                About 90 seconds
              </p>
            ) : null}
          </div>
        </form>
      </section>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 py-7 font-mono text-[11px] uppercase tracking-[0.2em] text-muted sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} CloserPrep</span>
          <a
            href="mailto:roman@closerprep.com"
            className="transition hover:text-ink"
          >
            roman@closerprep.com
          </a>
        </div>
      </footer>
    </main>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block font-mono text-[11px] uppercase tracking-[0.2em] text-muted"
      >
        {label}
      </label>
      <div className="mt-3">{children}</div>
      {hint ? (
        <p className="mt-2 text-[13px] leading-[1.55] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
