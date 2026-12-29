import type { FlaggedMoment, Rating } from "@/lib/analysis";
import { FlaggedMomentCard } from "./flagged-moment-card";
import { RatingChip, RatingDots } from "./rating";

// An invented example, built from the same parts as a real report.
const DIMENSIONS: Array<{ label: string; rating: Rating }> = [
  { label: "Discovery depth", rating: "strong" },
  { label: "Pitch alignment", rating: "adequate" },
  { label: "Objection handling", rating: "needs_work" },
  { label: "Talk / listen balance", rating: "adequate" },
  { label: "Commitment & next steps", rating: "needs_work" },
  { label: "Prospect engagement", rating: "strong" },
];

const MOMENT: FlaggedMoment = {
  type: "red",
  timestamp: "14:32",
  quote: "...so it would be around 8k a month, depending on the scope...",
  note: "You named the price before qualifying budget. The prospect went quiet for 40 seconds and never re-engaged on numbers.",
};

export function SampleReport() {
  return (
    <div className="relative">
      <div className="absolute -inset-x-2 -inset-y-3 -z-10 rounded-3xl bg-gradient-to-b from-accent-soft/40 to-transparent blur-2xl" />
      <div className="rounded-2xl border border-rule bg-surface shadow-[0_1px_0_rgba(255,255,255,0.6)_inset,0_20px_60px_-30px_rgba(10,12,19,0.25)]">
        <div className="eyebrow flex items-center justify-between gap-4 border-b border-rule px-6 py-4 text-[10px] sm:px-8">
          <span className="inline-flex items-center gap-2 text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Sample analysis
          </span>
          <span className="text-muted-soft">Example, not a real call</span>
        </div>

        <div className="grid gap-8 px-6 py-8 sm:grid-cols-[auto_1fr] sm:gap-12 sm:px-10 sm:py-10">
          <div>
            <div className="eyebrow text-muted">Overall grade</div>
            <div className="mt-3 text-[88px] font-semibold leading-none tracking-[-0.04em] text-ink sm:text-[112px]">
              C+
            </div>
            <p className="mt-4 max-w-[20ch] text-[15px] leading-[1.5] text-ink-soft">
              Strong discovery. Lost the deal at pricing.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="eyebrow mb-1 text-muted">Dimensions</div>
            {DIMENSIONS.map(({ label, rating }) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 border-b border-rule/70 pb-2.5 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <RatingDots rating={rating} />
                  <span className="text-[15px] font-medium text-ink">
                    {label}
                  </span>
                </div>
                <RatingChip rating={rating} />
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-rule px-6 py-7 sm:px-10 sm:py-8">
          <FlaggedMomentCard moment={MOMENT} />
          <div className="mt-4 flex items-start gap-3 border-t border-rule pt-4">
            <span className="eyebrow mt-1 text-[10px] text-accent">Try</span>
            <p className="text-[15px] font-medium leading-[1.5] text-ink">
              Ask what range they had in mind first, then anchor against it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
