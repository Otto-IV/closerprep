"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Status = "idle" | "submitting" | "error";

export default function AnalyzePage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [transcript, setTranscript] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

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
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, transcript }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      // The analysis runs in the background; poll until it is done, then go to
      // the permalink. Keep the button disabled (status stays "submitting").
      await pollUntilDone(data.id);
    } catch {
      setErrorMsg("Network error — please try again.");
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
      <header className="border-b border-zinc-200">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            CloserPrep
          </Link>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">
          Analyze a sales call
        </h1>
        <p className="mt-3 text-zinc-600">
          Paste your transcript below. You&apos;ll get a structured breakdown in
          about a minute.
        </p>

        {status === "error" ? (
          <div className="mt-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {errorMsg}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
          <Field
            label="Your email"
            htmlFor="email"
            hint="We&apos;ll save your report here so you can come back to it."
          >
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@yourcompany.com"
              disabled={status === "submitting"}
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-base shadow-sm outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 disabled:bg-zinc-50 disabled:text-zinc-500"
            />
          </Field>

          <Field
            label="Transcript"
            htmlFor="transcript"
            hint="Plain text, VTT, or SRT. Most transcripts are 5k–30k characters."
          >
            <textarea
              id="transcript"
              required
              rows={14}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste your full sales call transcript here..."
              disabled={status === "submitting"}
              className="w-full resize-y rounded-md border border-zinc-300 bg-white px-3 py-2.5 font-mono text-sm leading-relaxed shadow-sm outline-none transition focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 disabled:bg-zinc-50 disabled:text-zinc-500"
            />
            <div className="mt-1.5 flex justify-between text-xs text-zinc-500">
              <span>
                {transcriptChars < 200 && transcriptChars > 0
                  ? "Need a bit more — at least a few hundred characters."
                  : null}
              </span>
              <span>{transcriptChars.toLocaleString()} chars</span>
            </div>
          </Field>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-6 py-3 text-base font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
            >
              {status === "submitting" ? "Analyzing your call…" : "Analyze"}
            </button>
            {status === "submitting" ? (
              <span className="text-sm text-zinc-500">
                Reading your transcript and writing the breakdown — this takes
                about a minute.
              </span>
            ) : null}
          </div>
        </form>
      </section>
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
      <label htmlFor={htmlFor} className="block text-sm font-medium text-zinc-900">
        {label}
      </label>
      {hint ? <p className="mt-1 text-xs text-zinc-500">{hint}</p> : null}
      <div className="mt-2">{children}</div>
    </div>
  );
}
