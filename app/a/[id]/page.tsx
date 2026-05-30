import Link from "next/link";
import { notFound } from "next/navigation";
import { AnalysisView } from "@/app/_components/analysis-view";
import { getAnalysis } from "@/lib/analyses";

export const dynamic = "force-dynamic";

export default async function AnalysisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const stored = await getAnalysis(id);
  if (!stored) notFound();

  return (
    <main className="flex flex-1 flex-col">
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
            Analyze another call
            <span className="transition group-hover:translate-x-0.5">→</span>
          </Link>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-12 sm:py-16">
        <AnalysisView analysis={stored.analysis} transcript={stored.transcript} />
      </section>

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
    </main>
  );
}
