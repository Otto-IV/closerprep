import { ButtonLink } from "./_components/button";
import { HeaderLink, PageShell } from "./_components/page-shell";
import { SampleReport } from "./_components/sample-report";

const STEPS = [
  {
    title: "Paste your transcript",
    body: "From Zoom, Fathom, Fireflies, Otter, or any other tool. Plain text, VTT, or SRT all work.",
  },
  {
    title: "Wait about 90 seconds",
    body: "We read the call end to end, score every dimension, flag the moments that mattered, and write specific feedback. Every claim is quoted from your transcript.",
  },
  {
    title: "Get a private permalink",
    body: "One page with every dimension scored and every flagged moment timestamped. Save it, send it, come back later.",
  },
];

const DIMENSIONS = [
  {
    title: "Discovery depth",
    body: "Did you uncover the real problem, the budget, and how they actually decide?",
  },
  {
    title: "Pitch alignment",
    body: "Did the pitch map to what they care about, or did you read the standard deck?",
  },
  {
    title: "Objection handling",
    body: "When pushback came, did you address it cleanly, or talk past it?",
  },
  {
    title: "Talk / listen balance",
    body: "Were you leaving real room for them to speak, and noticing what they said?",
  },
  {
    title: "Commitment & next steps",
    body: "Did the call end with a concrete next step, or a vague 'I'll be in touch'?",
  },
  {
    title: "Prospect engagement",
    body: "Were they leaning in, or politely waiting for the call to end?",
  },
];

export default function Home() {
  return (
    <PageShell action={<HeaderLink href="/analyze">Analyze a call</HeaderLink>}>
      <section className="mx-auto w-full max-w-6xl px-6 pt-24 pb-24 sm:pt-32 sm:pb-32">
        <h1 className="max-w-[22ch] text-[44px] font-semibold leading-[1.04] tracking-[-0.025em] text-ink sm:text-[72px] sm:leading-[1.02] sm:tracking-[-0.03em]">
          Find out exactly why your sales calls win or lose.
        </h1>
        <p className="mt-8 max-w-[36rem] text-[17px] leading-[1.6] text-ink-soft sm:text-[19px] sm:leading-[1.55]">
          Paste a transcript. In 90 seconds, you&apos;ll see a graded breakdown
          of what worked, what missed, and exactly what to try on your next
          call.
        </p>
        <div className="mt-11 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
          <ButtonLink href="/analyze">Analyze a call</ButtonLink>
          <FreeCallsNote />
        </div>
        <div className="mt-20 sm:mt-24">
          <SampleReport />
        </div>
      </section>

      <SectionRule label="How it works" />
      <section className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <ol className="grid gap-x-14 gap-y-12 sm:grid-cols-3">
          {STEPS.map(({ title, body }, index) => (
            <li key={title}>
              <div className="eyebrow tabular-nums text-muted">
                Step {twoDigits(index + 1)}
              </div>
              <h2 className="mt-4 text-[22px] font-semibold leading-[1.2] tracking-[-0.015em] text-ink sm:text-[24px]">
                {title}
              </h2>
              <p className="mt-3 text-[15px] leading-[1.65] text-ink-soft">
                {body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <SectionRule label="What you get back" />
      <section className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <h2 className="max-w-[40rem] text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[46px] sm:leading-[1.05]">
          Six dimensions. The ones that decide the deal.
        </h2>
        <p className="mt-6 max-w-[36rem] text-[16px] leading-[1.65] text-muted">
          Each one gets a score, quotes from your call as evidence, and specific
          moves to try next.
        </p>
        <ul className="mt-14 grid gap-x-14 gap-y-10 sm:grid-cols-2">
          {DIMENSIONS.map(({ title, body }, index) => (
            <li key={title} className="border-t border-rule pt-5">
              <div className="flex items-baseline justify-between">
                <h3 className="text-[19px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink">
                  {title}
                </h3>
                <span className="eyebrow tabular-nums text-muted">
                  {twoDigits(index + 1)}
                </span>
              </div>
              <p className="mt-3 text-[15px] leading-[1.6] text-ink-soft">
                {body}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <SectionRule label="Try it" />
      <section className="mx-auto flex w-full max-w-6xl flex-col items-start gap-10 px-6 py-20 sm:flex-row sm:items-end sm:justify-between sm:py-28">
        <div className="max-w-[32rem]">
          <p className="eyebrow text-muted">Before your next call</p>
          <h2 className="mt-5 mb-5 text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[46px] sm:leading-[1.05]">
            Try it on your last call.
          </h2>
          <FreeCallsNote />
        </div>
        <ButtonLink href="/analyze">Analyze a call</ButtonLink>
      </section>
    </PageShell>
  );
}

function SectionRule({ label }: { label: string }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-6">
      <div className="eyebrow border-t border-rule pt-5 text-muted">
        {label}
      </div>
    </div>
  );
}

function FreeCallsNote() {
  return (
    <p className="eyebrow text-[12px] text-muted">
      Your first 3 calls are free · No signup · No card
    </p>
  );
}

function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}
