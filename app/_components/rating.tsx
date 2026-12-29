import type { Rating } from "@/lib/analysis";

const RATINGS: Record<
  Rating,
  { label: string; dots: number; dotClass: string; chipClass: string }
> = {
  strong: {
    label: "Strong",
    dots: 3,
    dotClass: "bg-strong",
    chipClass: "border-strong/15 bg-strong-soft text-strong",
  },
  adequate: {
    label: "Adequate",
    dots: 2,
    dotClass: "bg-muted",
    chipClass: "border-rule-strong bg-page text-muted",
  },
  needs_work: {
    label: "Needs work",
    dots: 1,
    dotClass: "bg-warn",
    chipClass: "border-warn/20 bg-warn-soft text-warn",
  },
};

export function RatingChip({ rating }: { rating: Rating }) {
  const { label, chipClass } = RATINGS[rating];
  return (
    <span
      className={`eyebrow inline-block shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] ${chipClass}`}
    >
      {label}
    </span>
  );
}

export function RatingDots({ rating }: { rating: Rating }) {
  const { dots, dotClass } = RATINGS[rating];
  return (
    <div className="flex items-center gap-1" aria-hidden>
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={`h-1.5 w-1.5 rounded-full ${n <= dots ? dotClass : "bg-rule-strong"}`}
        />
      ))}
    </div>
  );
}
