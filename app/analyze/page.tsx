"use client";

import Link from "next/link";
import { useState } from "react";
import {
  DIMENSIONS,
  DIMENSION_LABELS,
  type CallAnalysis,
  type Rating,
} from "@/lib/analysis";

type Status = "idle" | "submitting" | "done" | "error";

export default function AnalyzePage() {
  const [email, setEmail] = useState("");
  const [transcript, setTranscript] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [analysis, setAnalysis] = useState<CallAnalysis | null>(null);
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
    setAnalysis(null);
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
      setAnalysis(data.analysis as CallAnalysis);
      setStatus("done");
    } catch {
      setErrorMsg("Network error — please try again.");
      setStatus("error");
    }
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
        {status === "done" && analysis ? (
          <AnalysisView
            analysis={analysis}
            onReset={() => {
              setStatus("idle");
              setAnalysis(null);
              setTranscript("");
            }}
          />
        ) : (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">
              Analyze a sales call
            </h1>
            <p className="mt-3 text-zinc-600">
              Paste your transcript below. You&apos;ll get a structured
              breakdown in about a minute.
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
                    Reading your transcript and writing the breakdown — this
                    takes about a minute.
                  </span>
                ) : null}
              </div>
            </form>
          </>
        )}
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
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-zinc-900"
      >
        {label}
      </label>
      {hint ? <p className="mt-1 text-xs text-zinc-500">{hint}</p> : null}
      <div className="mt-2">{children}</div>
    </div>
  );
}

const RATING_STYLE: Record<Rating, string> = {
  strong: "bg-green-100 text-green-800",
  adequate: "bg-zinc-100 text-zinc-700",
  needs_work: "bg-amber-100 text-amber-900",
};

const RATING_LABEL: Record<Rating, string> = {
  strong: "Strong",
  adequate: "Adequate",
  needs_work: "Needs work",
};

function AnalysisView({
  analysis,
  onReset,
}: {
  analysis: CallAnalysis;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-medium uppercase tracking-wide text-zinc-500">
            Overall grade
          </div>
          <div className="mt-1 text-5xl font-semibold tracking-tight">
            {analysis.overallGrade}
          </div>
        </div>
        <button
          onClick={onReset}
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
        >
          Analyze another
        </button>
      </div>

      <p className="text-zinc-700">{analysis.gradeRationale}</p>

      <section>
        <h2 className="text-lg font-semibold">Summary</h2>
        <p className="mt-2 text-zinc-700">{analysis.callSummary}</p>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Scoring dimensions</h2>
        <div className="mt-3 flex flex-col gap-3">
          {DIMENSIONS.map((key) => {
            const d = analysis.dimensions.find((x) => x.dimension === key);
            if (!d) return null;
            return (
              <div key={key} className="rounded-md border border-zinc-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium">{DIMENSION_LABELS[key]}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${RATING_STYLE[d.rating]}`}
                  >
                    {RATING_LABEL[d.rating]}
                  </span>
                </div>
                <p className="mt-2 text-sm text-zinc-600">{d.evidence}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Call breakdown</h2>
        <div className="mt-3 flex flex-col gap-5">
          {analysis.phases.map((phase, i) => (
            <div key={i}>
              <div className="font-medium">
                {phase.name}
                {phase.startTimestamp ? (
                  <span className="ml-2 text-xs font-normal text-zinc-500">
                    {phase.startTimestamp}
                    {phase.endTimestamp ? `–${phase.endTimestamp}` : ""}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-zinc-600">{phase.summary}</p>
              <ul className="mt-2 flex flex-col gap-2">
                {phase.flaggedMoments.map((m, j) => (
                  <li
                    key={j}
                    className={`rounded-md border-l-2 py-1 pl-3 text-sm ${
                      m.type === "green"
                        ? "border-green-500"
                        : "border-amber-500"
                    }`}
                  >
                    {m.quote ? (
                      <span className="text-zinc-500">
                        {m.timestamp ? `${m.timestamp} ` : ""}“{m.quote}”
                      </span>
                    ) : null}
                    <span className="block text-zinc-700">{m.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {analysis.actionableFeedback.length > 0 ? (
        <section>
          <h2 className="text-lg font-semibold">What to do differently</h2>
          <ul className="mt-3 flex flex-col gap-4">
            {analysis.actionableFeedback.map((f, i) => (
              <li key={i} className="rounded-md bg-zinc-50 p-4">
                <p className="text-sm text-zinc-700">
                  {f.timestamp ? (
                    <span className="text-zinc-500">{f.timestamp} </span>
                  ) : null}
                  {f.whatHappened}
                </p>
                <p className="mt-1.5 text-sm font-medium text-zinc-900">
                  → {f.whatToDoInstead}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
