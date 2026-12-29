import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnalysisView } from "@/app/_components/analysis-view";
import { HeaderLink, PageShell } from "@/app/_components/page-shell";
import { getAnalysis } from "@/lib/analyses";

export const dynamic = "force-dynamic";

// Reports contain private transcripts, so search engines should skip them.
export const metadata: Metadata = {
  title: "Call report | CloserPrep",
  robots: { index: false, follow: false },
};

export default async function AnalysisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const stored = await getAnalysis(id);
  if (!stored) notFound();

  return (
    <PageShell
      action={<HeaderLink href="/analyze">Analyze another call</HeaderLink>}
    >
      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-12 sm:py-16">
        <AnalysisView
          analysis={stored.analysis}
          transcript={stored.transcript}
        />
      </section>
    </PageShell>
  );
}
