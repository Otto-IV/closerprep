import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <SiteHeader />

      <section className="mx-auto w-full max-w-6xl px-6 pt-24 pb-24 sm:pt-32 sm:pb-32">
        <h1 className="max-w-[22ch] text-[44px] font-semibold leading-[1.04] tracking-[-0.025em] text-ink sm:text-[72px] sm:leading-[1.02] sm:tracking-[-0.03em]">
          Find out exactly why your sales calls win or lose.
        </h1>

        <p className="mt-8 max-w-[36rem] text-[17px] leading-[1.6] text-ink-soft sm:text-[19px] sm:leading-[1.55]">
          Paste a transcript. In 90 seconds, you'll see a graded breakdown of
          what worked, what missed, and exactly what to try on your next call.
        </p>

        <div className="mt-11 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
          <CTAButton href="/analyze">Analyze a call</CTAButton>
          <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-muted">
            Your first 3 calls are free
            <Sep />
            No signup
            <Sep />
            No card
          </p>
        </div>

        <div className="mt-20 sm:mt-24">
          <SampleReport />
        </div>
      </section>

      <SectionRule label="How it works" />
      <section className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <div className="grid gap-x-14 gap-y-12 sm:grid-cols-3">
          <Step
            n="01"
            title="Paste your transcript"
            body="From Zoom, Fathom, Fireflies, Otter, or any other tool. Plain text, VTT, or SRT all work."
          />
          <Step
            n="02"
            title="Wait about 90 seconds"
            body="We read the call end to end, score every dimension, flag the moments that mattered, and write specific feedback. Every claim is quoted from your transcript."
          />
          <Step
            n="03"
            title="Get a private permalink"
            body="One page with every dimension scored and every flagged moment timestamped. Save it, send it, come back later."
          />
        </div>
      </section>

      <SectionRule label="What you get back" />
      <section className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <div className="max-w-[40rem]">
          <h2 className="text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[46px] sm:leading-[1.05]">
            Six dimensions. The ones that decide the deal.
          </h2>
          <p className="mt-6 max-w-[36rem] text-[16px] leading-[1.65] text-muted">
            Each one gets a score, quotes from your call as evidence, and
            specific moves to try next.
          </p>
        </div>

        <div className="mt-14 grid gap-x-14 gap-y-10 sm:grid-cols-2">
          <Dimension
            n="01"
            label="Discovery depth"
            body="Did you uncover the real problem, the budget, and how they actually decide?"
          />
          <Dimension
            n="02"
            label="Pitch alignment"
            body="Did the pitch map to what they care about, or did you read the standard deck?"
          />
          <Dimension
            n="03"
            label="Objection handling"
            body="When pushback came, did you address it cleanly, or talk past it?"
          />
          <Dimension
            n="04"
            label="Talk / listen balance"
            body="Were you leaving real room for them to speak, and noticing what they said?"
          />
          <Dimension
            n="05"
            label="Commitment & next steps"
            body="Did the call end with a concrete next step, or a vague 'I'll be in touch'?"
          />
          <Dimension
            n="06"
            label="Prospect engagement"
            body="Were they leaning in, or politely waiting for the call to end?"
          />
        </div>
      </section>

      <SectionRule label="Try it" />
      <section>
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-10 px-6 py-20 sm:flex-row sm:items-end sm:justify-between sm:py-28">
          <div className="max-w-[32rem]">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              Before your next call
            </p>
            <h2 className="mt-5 text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[46px] sm:leading-[1.05]">
              Try it on your last call.
            </h2>
            <p className="mt-5 font-mono text-[12px] uppercase tracking-[0.18em] text-muted">
              Your first 3 calls are free
              <Sep />
              No signup
              <Sep />
              No card
            </p>
          </div>
          <CTAButton href="/analyze">Analyze a call</CTAButton>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

function SiteHeader() {
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link
          href="/"
          className="text-[16px] font-semibold tracking-[-0.01em] text-ink"
        >
          closerprep<span className="text-accent">.</span>
        </Link>
        <Link
          href="/analyze"
          className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted transition hover:text-ink"
        >
          Analyze a call
          <span className="transition group-hover:translate-x-0.5">→</span>
        </Link>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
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
  );
}

function SectionRule({ label }: { label: string }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-6">
      <div className="border-t border-rule pt-5">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          {label}
        </span>
      </div>
    </div>
  );
}

function Sep() {
  return <span className="mx-2 text-rule-strong">·</span>;
}

function CTAButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_8px_24px_-12px_rgba(31,68,255,0.55)] transition hover:bg-accent-hover"
    >
      {children}
      <span className="transition group-hover:translate-x-0.5">→</span>
    </Link>
  );
}

function Step({
  n,
  title,
  body,
}: {
  n: string;
  title: string;
  body: string;
}) {
  return (
    <div>
      <div className="font-mono text-[11px] uppercase tracking-[0.2em] tabular-nums text-muted">
        Step {n}
      </div>
      <h3 className="mt-4 text-[22px] font-semibold leading-[1.2] tracking-[-0.015em] text-ink sm:text-[24px]">
        {title}
      </h3>
      <p className="mt-3 text-[15px] leading-[1.65] text-ink-soft">{body}</p>
    </div>
  );
}

function Dimension({
  n,
  label,
  body,
}: {
  n: string;
  label: string;
  body: string;
}) {
  return (
    <div className="border-t border-rule pt-5">
      <div className="flex items-baseline justify-between">
        <h4 className="text-[19px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink">
          {label}
        </h4>
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] tabular-nums text-muted">
          {n}
        </span>
      </div>
      <p className="mt-3 text-[15px] leading-[1.6] text-ink-soft">{body}</p>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   Sample report preview — the quality signal. Made to look like the real
   AnalysisView fragment so prospects see what they get, not a marketing claim.
   ────────────────────────────────────────────────────────────────────────── */

const SAMPLE_DIMENSIONS: Array<{ label: string; rating: "strong" | "adequate" | "needs_work" }> = [
  { label: "Discovery depth", rating: "strong" },
  { label: "Pitch alignment", rating: "adequate" },
  { label: "Objection handling", rating: "needs_work" },
  { label: "Talk / listen balance", rating: "adequate" },
  { label: "Commitment & next steps", rating: "needs_work" },
  { label: "Prospect engagement", rating: "strong" },
];

const RATING_LABEL: Record<"strong" | "adequate" | "needs_work", string> = {
  strong: "Strong",
  adequate: "Adequate",
  needs_work: "Needs work",
};

const RATING_CHIP: Record<"strong" | "adequate" | "needs_work", string> = {
  strong: "bg-strong-soft text-strong border-strong/15",
  adequate: "bg-page text-muted border-rule-strong",
  needs_work: "bg-warn-soft text-warn border-warn/20",
};

const RATING_DOT_COLOR: Record<"strong" | "adequate" | "needs_work", string> = {
  strong: "bg-strong",
  adequate: "bg-muted",
  needs_work: "bg-warn",
};

const RATING_DOT_COUNT: Record<"strong" | "adequate" | "needs_work", number> = {
  strong: 3,
  adequate: 2,
  needs_work: 1,
};

function SampleRatingDots({ rating }: { rating: "strong" | "adequate" | "needs_work" }) {
  const filled = RATING_DOT_COUNT[rating];
  const color = RATING_DOT_COLOR[rating];
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={`h-1.5 w-1.5 rounded-full ${n <= filled ? color : "bg-rule-strong"}`}
        />
      ))}
    </div>
  );
}

function SampleReport() {
  return (
    <div className="relative">
      <div className="absolute -inset-x-2 -inset-y-3 -z-10 rounded-3xl bg-gradient-to-b from-accent-soft/40 to-transparent blur-2xl" />
      <div className="rounded-2xl border border-rule bg-surface shadow-[0_1px_0_rgba(255,255,255,0.6)_inset,0_20px_60px_-30px_rgba(10,12,19,0.25)]">
        <div className="flex items-center justify-between gap-4 border-b border-rule px-6 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Sample analysis
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-soft">
            Anonymized · 27 min call
          </span>
        </div>

        <div className="grid gap-8 px-6 py-8 sm:grid-cols-[auto_1fr] sm:gap-12 sm:px-10 sm:py-10">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              Overall grade
            </div>
            <div className="mt-3 text-[88px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-ink sm:text-[112px]">
              C+
            </div>
            <p className="mt-4 max-w-[20ch] text-[15px] leading-[1.5] text-ink-soft">
              Strong discovery. Lost the deal at pricing.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              Dimensions
            </div>
            {SAMPLE_DIMENSIONS.map((d) => (
              <div
                key={d.label}
                className="flex items-center justify-between gap-4 border-b border-rule/70 pb-2.5 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <SampleRatingDots rating={d.rating} />
                  <span className="text-[15px] font-medium text-ink">{d.label}</span>
                </div>
                <span
                  className={`shrink-0 self-center whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] ${RATING_CHIP[d.rating]}`}
                >
                  {RATING_LABEL[d.rating]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-rule px-6 py-7 sm:px-10 sm:py-8">
          <div className="flex overflow-hidden rounded-xl bg-warn-soft/40">
            <span className="w-1 shrink-0 bg-warn" aria-hidden />
            <div className="flex-1 px-4 py-3.5 sm:px-5 sm:py-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-warn">
                  Missed
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] tabular-nums text-muted">
                  14:32
                </span>
              </div>
              <p className="mt-2.5 font-mono text-[13px] leading-[1.6] text-ink-soft">
                &ldquo;...so it would be around 8k a month, depending on the scope...&rdquo;
              </p>
              <p className="mt-2 text-[14px] leading-[1.6] text-ink">
                You named the price before qualifying budget. The prospect went
                quiet for 40 seconds and never re-engaged on numbers.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-start gap-3 border-t border-rule pt-4">
            <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
              Try
            </span>
            <p className="text-[15px] font-medium leading-[1.5] text-ink">
              Ask what range they had in mind first, then anchor against it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
