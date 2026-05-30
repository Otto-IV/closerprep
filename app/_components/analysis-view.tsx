import {
  DIMENSIONS,
  DIMENSION_LABELS,
  type ActionableFeedback,
  type CallAnalysis,
  type DimensionScore,
  type FlaggedMoment,
  type Phase,
  type Rating,
  type SpeakerAttribution,
} from "@/lib/analysis";

const RATING_CHIP: Record<Rating, string> = {
  strong: "bg-strong-soft text-strong border-strong/15",
  adequate: "bg-page text-muted border-rule-strong",
  needs_work: "bg-warn-soft text-warn border-warn/20",
};

const RATING_LABEL: Record<Rating, string> = {
  strong: "Strong",
  adequate: "Adequate",
  needs_work: "Needs work",
};

const RATING_DOT_COLOR: Record<Rating, string> = {
  strong: "bg-strong",
  adequate: "bg-muted",
  needs_work: "bg-warn",
};

const RATING_DOT_COUNT: Record<Rating, number> = {
  strong: 3,
  adequate: 2,
  needs_work: 1,
};

export function AnalysisView({
  analysis,
  transcript,
}: {
  analysis: CallAnalysis;
  transcript?: string;
}) {
  const stats = deriveStats(analysis);
  return (
    <div className="flex flex-col gap-20">
      <OverviewHero analysis={analysis} stats={stats} />
      <DimensionsSection dimensions={analysis.dimensions} />
      <CallBreakdown phases={analysis.phases} />
      {analysis.actionableFeedback.length > 0 ? (
        <KeyActions actions={analysis.actionableFeedback} />
      ) : null}
      {transcript ? <TranscriptSection transcript={transcript} /> : null}
    </div>
  );
}

/* ─── Overview hero ──────────────────────────────────────────────────── */

function OverviewHero({
  analysis,
  stats,
}: {
  analysis: CallAnalysis;
  stats: CallStats;
}) {
  return (
    <section>
      <div className="grid grid-cols-1 gap-8 border-b border-rule pb-12 sm:grid-cols-[auto_1fr] sm:gap-14">
        <GradeBlock grade={analysis.overallGrade} />
        <div className="flex flex-col gap-6">
          <p className="max-w-[44ch] text-[20px] font-medium leading-[1.45] tracking-[-0.005em] text-ink sm:text-[22px] sm:leading-[1.4]">
            {analysis.gradeRationale}
          </p>
          <SpeakerCaption attribution={analysis.speakerAttribution} />
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatTile value={`${stats.strongDims}/${analysis.dimensions.length}`} label="Strong dimensions" />
        <StatTile value={stats.greenFlags.toString()} label="Green moments" tone="strong" />
        <StatTile value={stats.redFlags.toString()} label="Red moments" tone="warn" />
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

function GradeBlock({ grade }: { grade: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        Overall grade
      </span>
      <span className="mt-2 text-[112px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-ink sm:text-[144px]">
        {grade}
      </span>
    </div>
  );
}

function SpeakerCaption({ attribution }: { attribution: SpeakerAttribution }) {
  if (!attribution?.sellerLabel) return null;
  return (
    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
      <span className="text-muted-soft">Identified you as</span>{" "}
      <span className="text-ink-soft">{attribution.sellerLabel}</span>
      <span className="mx-2 text-rule-strong">·</span>
      <span className="text-ink-soft">{attribution.confidence}</span> confidence
    </p>
  );
}

function StatTile({
  value,
  label,
  tone,
}: {
  value: string;
  label: string;
  tone?: "strong" | "warn";
}) {
  const toneRing =
    tone === "strong"
      ? "bg-strong-soft/60 border-strong/15"
      : tone === "warn"
      ? "bg-warn-soft/60 border-warn/20"
      : "bg-surface border-rule";
  const toneValue =
    tone === "strong" ? "text-strong" : tone === "warn" ? "text-warn" : "text-ink";
  return (
    <div className={`rounded-xl border px-4 py-4 ${toneRing}`}>
      <div className={`text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums ${toneValue}`}>
        {value}
      </div>
      <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        {label}
      </div>
    </div>
  );
}

/* ─── Key actions (formerly bottom of page, now front-loaded) ──────────── */

function KeyActions({ actions }: { actions: ActionableFeedback[] }) {
  return (
    <section>
      <SectionLabel label="What to do next time" count={actions.length} />
      <ol className="mt-6 flex flex-col gap-4">
        {actions.map((a, i) => (
          <ActionItem key={i} action={a} index={i + 1} />
        ))}
      </ol>
    </section>
  );
}

function ActionItem({ action, index }: { action: ActionableFeedback; index: number }) {
  return (
    <li className="rounded-2xl border border-rule bg-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] tabular-nums text-muted">
          Action {String(index).padStart(2, "0")}
        </span>
        {action.timestamp ? (
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] tabular-nums text-muted">
            {action.timestamp}
          </span>
        ) : null}
      </div>
      <p className="mt-4 text-[14px] leading-[1.65] text-ink-soft">
        {action.whatHappened}
      </p>
      <div className="mt-4 flex items-start gap-3 border-t border-rule pt-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          Try
        </span>
        <p className="text-[16px] font-medium leading-[1.5] text-ink">
          {action.whatToDoInstead}
        </p>
      </div>
    </li>
  );
}

/* ─── Dimensions ──────────────────────────────────────────────────────── */

function DimensionsSection({ dimensions }: { dimensions: DimensionScore[] }) {
  const ordered = DIMENSIONS
    .map((key) => dimensions.find((d) => d.dimension === key))
    .filter((d): d is DimensionScore => Boolean(d));
  return (
    <section>
      <SectionLabel label="Dimensions" count={ordered.length} />
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ordered.map((d) => (
          <DimensionCard key={d.dimension} dim={d} />
        ))}
      </div>
    </section>
  );
}

function DimensionCard({ dim }: { dim: DimensionScore }) {
  return (
    <div className="flex flex-col rounded-2xl border border-rule bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[17px] font-semibold leading-[1.25] tracking-[-0.01em] text-ink">
          {DIMENSION_LABELS[dim.dimension]}
        </h3>
        <RatingDots rating={dim.rating} />
      </div>
      <div className="mt-3">
        <span
          className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] ${RATING_CHIP[dim.rating]}`}
        >
          {RATING_LABEL[dim.rating]}
        </span>
      </div>
      <p className="mt-4 text-[13.5px] leading-[1.65] text-ink-soft">{dim.evidence}</p>
    </div>
  );
}

function RatingDots({ rating }: { rating: Rating }) {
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

/* ─── Call breakdown ──────────────────────────────────────────────────── */

function CallBreakdown({ phases }: { phases: Phase[] }) {
  return (
    <section>
      <SectionLabel label="Call breakdown" count={phases.length} />
      <ol className="mt-6 flex flex-col gap-4">
        {phases.map((phase, i) => (
          <PhaseCard key={i} phase={phase} index={i + 1} />
        ))}
      </ol>
    </section>
  );
}

function PhaseCard({ phase, index }: { phase: Phase; index: number }) {
  const flaggedGreen = phase.flaggedMoments.filter((m) => m.type === "green").length;
  const flaggedRed = phase.flaggedMoments.filter((m) => m.type === "red").length;
  return (
    <li className="rounded-2xl border border-rule bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] tabular-nums text-muted">
            Phase {String(index).padStart(2, "0")}
          </span>
          <h3 className="text-[18px] font-semibold leading-[1.25] tracking-[-0.01em] text-ink">
            {phase.name}
          </h3>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] tabular-nums text-muted">
          {phase.startTimestamp ? (
            <span>
              {phase.startTimestamp}
              {phase.endTimestamp ? `–${phase.endTimestamp}` : ""}
            </span>
          ) : null}
          {(flaggedGreen > 0 || flaggedRed > 0) && phase.startTimestamp ? (
            <span className="text-rule-strong">·</span>
          ) : null}
          {flaggedGreen > 0 ? (
            <span className="text-strong">{flaggedGreen} green</span>
          ) : null}
          {flaggedGreen > 0 && flaggedRed > 0 ? (
            <span className="text-rule-strong">·</span>
          ) : null}
          {flaggedRed > 0 ? <span className="text-warn">{flaggedRed} red</span> : null}
        </div>
      </div>
      <p className="mt-4 max-w-[60ch] text-[14px] leading-[1.65] text-ink-soft">
        {phase.summary}
      </p>
      {phase.flaggedMoments.length > 0 ? (
        <ul className="mt-5 flex flex-col gap-3">
          {phase.flaggedMoments.map((m, j) => (
            <FlaggedMomentItem key={j} moment={m} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function FlaggedMomentItem({ moment }: { moment: FlaggedMoment }) {
  const isGreen = moment.type === "green";
  const rail = isGreen ? "bg-strong" : "bg-warn";
  const tint = isGreen ? "bg-strong-soft/40" : "bg-warn-soft/40";
  const label = isGreen ? "Strong move" : "Missed";
  const labelColor = isGreen ? "text-strong" : "text-warn";
  return (
    <li className={`flex overflow-hidden rounded-xl ${tint}`}>
      <span className={`w-1 shrink-0 ${rail}`} aria-hidden />
      <div className="flex-1 px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className={`font-mono text-[10px] uppercase tracking-[0.2em] ${labelColor}`}>
            {label}
          </span>
          {moment.timestamp ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] tabular-nums text-muted">
              {moment.timestamp}
            </span>
          ) : null}
        </div>
        {moment.quote ? (
          <p className="mt-2.5 font-mono text-[13px] leading-[1.6] text-ink-soft">
            &ldquo;{moment.quote}&rdquo;
          </p>
        ) : null}
        <p className="mt-2 text-[14px] leading-[1.6] text-ink">{moment.note}</p>
      </div>
    </li>
  );
}

/* ─── Transcript ──────────────────────────────────────────────────────── */

function TranscriptSection({ transcript }: { transcript: string }) {
  const lines = transcript.split(/\r?\n/);
  return (
    <section>
      <SectionLabel label="Full transcript" />
      <details className="group mt-6 overflow-hidden rounded-2xl border border-rule bg-surface">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition hover:bg-page sm:px-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            Show transcript
          </span>
          <span className="font-mono text-[14px] text-muted transition group-open:rotate-45">
            +
          </span>
        </summary>
        <div className="border-t border-rule bg-page/60">
          <div className="max-h-[640px] overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex flex-col gap-1.5 font-mono text-[12.5px] leading-[1.65] text-ink-soft">
              {lines.map((line, i) => (
                <TranscriptLine key={i} line={line} />
              ))}
            </div>
          </div>
        </div>
      </details>
    </section>
  );
}

// Detects a "Label: rest of line" prefix to lightly emphasize the speaker without
// being clever about format. Works for "Speaker 1:", "Alex:", "00:14 Speaker 2:",
// and similar conventions across Zoom / Fathom / Fireflies / Otter exports.
const SPEAKER_PREFIX = /^([\d:\s.\-]*?)([A-Z][A-Za-z0-9 .'-]{0,30}?:)\s?/;

function TranscriptLine({ line }: { line: string }) {
  if (line.trim() === "") {
    return <div className="h-2" aria-hidden />;
  }
  const match = line.match(SPEAKER_PREFIX);
  if (!match) {
    return <p className="whitespace-pre-wrap break-words">{line}</p>;
  }
  const before = match[1] ?? "";
  const label = match[2];
  const rest = line.slice(match[0].length);
  return (
    <p className="whitespace-pre-wrap break-words">
      {before ? <span className="text-muted-soft">{before}</span> : null}
      <span className="font-semibold text-ink">{label}</span> {rest}
    </p>
  );
}

/* ─── Shared bits ─────────────────────────────────────────────────────── */

function SectionLabel({ label, count }: { label: string; count?: number }) {
  return (
    <div className="flex items-baseline justify-between border-t border-rule pt-4">
      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        {label}
      </span>
      {typeof count === "number" ? (
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] tabular-nums text-muted">
          {String(count).padStart(2, "0")}
        </span>
      ) : null}
    </div>
  );
}

/* ─── Helpers ─────────────────────────────────────────────────────────── */

interface CallStats {
  greenFlags: number;
  redFlags: number;
  strongDims: number;
}

function deriveStats(analysis: CallAnalysis): CallStats {
  let greenFlags = 0;
  let redFlags = 0;
  for (const p of analysis.phases) {
    for (const m of p.flaggedMoments) {
      if (m.type === "green") greenFlags++;
      else redFlags++;
    }
  }
  const strongDims = analysis.dimensions.filter((d) => d.rating === "strong").length;
  return { greenFlags, redFlags, strongDims };
}
