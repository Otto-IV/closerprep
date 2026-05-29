import Link from "next/link";
import {
  DIMENSIONS,
  DIMENSION_LABELS,
  type CallAnalysis,
  type Rating,
} from "@/lib/analysis";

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

export function AnalysisView({ analysis }: { analysis: CallAnalysis }) {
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
        <Link
          href="/analyze"
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
        >
          Analyze another
        </Link>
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
                      m.type === "green" ? "border-green-500" : "border-amber-500"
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
