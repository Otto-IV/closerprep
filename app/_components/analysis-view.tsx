import {
  DIMENSION_LABELS,
  DIMENSIONS,
  type ActionableFeedback,
  type CallAnalysis,
  type DimensionScore,
  type FlaggedMoment,
  type Phase,
  type SpeakerAttribution,
} from "@/lib/analysis";
import { FlaggedMomentCard } from "./flagged-moment-card";
import { RatingChip, RatingDots } from "./rating";

export function AnalysisView({
  analysis,
  transcript,
}: {
  analysis: CallAnalysis;
  transcript: string;
}) {
  return (
    <div className="flex flex-col gap-20">
      <Overview analysis={analysis} />
      <Dimensions dimensions={analysis.dimensions} />
      <CallBreakdown phases={analysis.phases} />
      {analysis.actionableFeedback.length > 0 ? (
        <NextSteps actions={analysis.actionableFeedback} />
      ) : null}
      <Transcript transcript={transcript} />
    </div>
  );
}

function Overview({ analysis }: { analysis: CallAnalysis }) {
  const moments = analysis.phases.flatMap((phase) => phase.flaggedMoments);
  const strong = analysis.dimensions.filter((d) => d.rating === "strong");
  return (
    <section>
      <div className="grid grid-cols-1 gap-8 border-b border-rule pb-12 sm:grid-cols-[auto_1fr] sm:gap-14">
        <div className="flex flex-col">
          <span className="eyebrow text-muted">Overall grade</span>
          <span className="mt-2 text-[112px] font-semibold leading-none tracking-[-0.04em] text-ink sm:text-[144px]">
            {analysis.overallGrade}
          </span>
        </div>
        <div className="flex flex-col gap-6">
          <p className="max-w-[44ch] text-[20px] font-medium leading-[1.45] tracking-[-0.005em] text-ink sm:text-[22px] sm:leading-[1.4]">
            {analysis.gradeRationale}
          </p>
          <SpeakerCaption attribution={analysis.speakerAttribution} />
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatTile
          value={`${strong.length}/${analysis.dimensions.length}`}
          label="Strong dimensions"
          className="border-rule bg-surface text-ink"
        />
        <StatTile
          value={countMoments(moments, "green")}
          label="Green moments"
          className="border-strong/15 bg-strong-soft/60 text-strong"
        />
        <StatTile
          value={countMoments(moments, "red")}
          label="Red moments"
          className="border-warn/20 bg-warn-soft/60 text-warn"
        />
      </div>

      <div className="mt-12">
        <SectionLabel label="Summary" />
        <p className="mt-5 max-w-[60ch] text-[16px] leading-[1.7] text-ink-soft">
          {analysis.callSummary}
        </p>
      </div>
    </section>
  );
}

function SpeakerCaption({ attribution }: { attribution: SpeakerAttribution }) {
  if (!attribution.sellerLabel) return null;
  return (
    <p className="eyebrow text-ink-soft">
      <span className="text-muted-soft">Identified you as</span>{" "}
      {attribution.sellerLabel}
      <span className="mx-2 text-rule-strong">·</span>
      {attribution.confidence} <span className="text-muted">confidence</span>
    </p>
  );
}

function StatTile({
  value,
  label,
  className,
}: {
  value: React.ReactNode;
  label: string;
  className: string;
}) {
  return (
    <div className={`rounded-xl border px-4 py-4 ${className}`}>
      <div className="text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
        {value}
      </div>
      <div className="eyebrow mt-2 text-[10px] text-muted">{label}</div>
    </div>
  );
}

function Dimensions({ dimensions }: { dimensions: DimensionScore[] }) {
  // Always show the six dimensions in the same order.
  const ordered = DIMENSIONS.flatMap((key) =>
    dimensions.filter((d) => d.dimension === key),
  );
  return (
    <section>
      <SectionLabel label="Dimensions" count={ordered.length} />
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ordered.map(({ dimension, rating, evidence }) => (
          <div
            key={dimension}
            className="flex flex-col items-start rounded-2xl border border-rule bg-surface p-5"
          >
            <div className="flex w-full items-start justify-between gap-3">
              <h3 className="text-[17px] font-semibold leading-[1.25] tracking-[-0.01em] text-ink">
                {DIMENSION_LABELS[dimension]}
              </h3>
              <RatingDots rating={rating} />
            </div>
            <div className="mt-3">
              <RatingChip rating={rating} />
            </div>
            <p className="mt-4 text-[13.5px] leading-[1.65] text-ink-soft">
              {evidence}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CallBreakdown({ phases }: { phases: Phase[] }) {
  return (
    <section>
      <SectionLabel label="Call breakdown" count={phases.length} />
      <ol className="mt-6 flex flex-col gap-4">
        {phases.map((phase, index) => (
          <PhaseCard key={index} phase={phase} number={index + 1} />
        ))}
      </ol>
    </section>
  );
}

function PhaseCard({ phase, number }: { phase: Phase; number: number }) {
  const { startTimestamp, endTimestamp, flaggedMoments } = phase;
  const green = countMoments(flaggedMoments, "green");
  const red = countMoments(flaggedMoments, "red");
  return (
    <li className="rounded-2xl border border-rule bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <div className="flex items-baseline gap-3">
          <span className="eyebrow tabular-nums text-muted">
            Phase {twoDigits(number)}
          </span>
          <h3 className="text-[18px] font-semibold leading-[1.25] tracking-[-0.01em] text-ink">
            {phase.name}
          </h3>
        </div>
        <div className="eyebrow flex items-center gap-4 tabular-nums text-muted">
          {startTimestamp ? (
            <span>
              {[startTimestamp, endTimestamp].filter(Boolean).join("–")}
            </span>
          ) : null}
          {green > 0 ? (
            <span className="text-strong">{green} green</span>
          ) : null}
          {red > 0 ? <span className="text-warn">{red} red</span> : null}
        </div>
      </div>
      <p className="mt-4 max-w-[60ch] text-[14px] leading-[1.65] text-ink-soft">
        {phase.summary}
      </p>
      {flaggedMoments.length > 0 ? (
        <ul className="mt-5 flex flex-col gap-3">
          {flaggedMoments.map((moment, index) => (
            <li key={index}>
              <FlaggedMomentCard moment={moment} />
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function NextSteps({ actions }: { actions: ActionableFeedback[] }) {
  return (
    <section>
      <SectionLabel label="What to do next time" count={actions.length} />
      <ol className="mt-6 flex flex-col gap-4">
        {actions.map((action, index) => (
          <li
            key={index}
            className="rounded-2xl border border-rule bg-surface p-5 sm:p-6"
          >
            <div className="eyebrow flex items-baseline justify-between gap-4 tabular-nums text-muted">
              <span>Action {twoDigits(index + 1)}</span>
              <span>{action.timestamp}</span>
            </div>
            <p className="mt-4 text-[14px] leading-[1.65] text-ink-soft">
              {action.whatHappened}
            </p>
            <div className="mt-4 flex items-baseline gap-3 border-t border-rule pt-4">
              <span className="eyebrow text-[10px] text-accent">Try</span>
              <p className="text-[16px] font-medium leading-[1.5] text-ink">
                {action.whatToDoInstead}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Transcript({ transcript }: { transcript: string }) {
  return (
    <section>
      <SectionLabel label="Full transcript" />
      <details className="group mt-6 overflow-hidden rounded-2xl border border-rule bg-surface">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-muted transition hover:bg-page sm:px-6">
          <span className="eyebrow">Show transcript</span>
          <span
            className="font-mono text-[14px] transition group-open:rotate-45"
            aria-hidden
          >
            +
          </span>
        </summary>
        <div className="flex max-h-[640px] flex-col gap-1.5 overflow-y-auto border-t border-rule bg-page/60 px-5 py-5 font-mono text-[12.5px] leading-[1.65] text-ink-soft sm:px-6 sm:py-6">
          {transcript.split(/\r?\n/).map((line, index) => (
            <TranscriptLine key={index} line={line} />
          ))}
        </div>
      </details>
    </section>
  );
}

// Matches a speaker label with an optional timestamp in front, such as "Alex:",
// "Speaker 1:" or "00:14 Speaker 2:".
const SPEAKER_PREFIX = /^([\d:\s.\-]*?)([A-Z][A-Za-z0-9 .'-]{0,30}?:)\s?/;

function TranscriptLine({ line }: { line: string }) {
  if (line.trim() === "") return <div className="h-2" aria-hidden />;

  const match = line.match(SPEAKER_PREFIX);
  if (!match) {
    return <p className="whitespace-pre-wrap break-words">{line}</p>;
  }
  const [prefix, timestamp, speaker] = match;
  return (
    <p className="whitespace-pre-wrap break-words">
      <span className="text-muted-soft">{timestamp}</span>
      <span className="font-semibold text-ink">{speaker}</span>{" "}
      {line.slice(prefix.length)}
    </p>
  );
}

function SectionLabel({ label, count }: { label: string; count?: number }) {
  return (
    <div className="eyebrow flex items-baseline justify-between border-t border-rule pt-4 text-muted">
      <h2>{label}</h2>
      {count === undefined ? null : (
        <span className="tabular-nums">{twoDigits(count)}</span>
      )}
    </div>
  );
}

function countMoments(moments: FlaggedMoment[], type: FlaggedMoment["type"]) {
  return moments.filter((moment) => moment.type === type).length;
}

function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}
