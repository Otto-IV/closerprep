import type { FlaggedMoment } from "@/lib/analysis";

const STYLES = {
  green: {
    label: "Strong move",
    text: "text-strong",
    rail: "bg-strong",
    background: "bg-strong-soft/40",
  },
  red: {
    label: "Missed",
    text: "text-warn",
    rail: "bg-warn",
    background: "bg-warn-soft/40",
  },
};

export function FlaggedMomentCard({ moment }: { moment: FlaggedMoment }) {
  const style = STYLES[moment.type];
  return (
    <div className={`flex overflow-hidden rounded-xl ${style.background}`}>
      <span className={`w-1 shrink-0 ${style.rail}`} aria-hidden />
      <div className="flex-1 px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className={`eyebrow text-[10px] ${style.text}`}>
            {style.label}
          </span>
          {moment.timestamp ? (
            <span className="eyebrow text-[10px] tabular-nums text-muted">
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
    </div>
  );
}
