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
      <header className="border-b border-zinc-200">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            CloserPrep
          </Link>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-12">
        <AnalysisView analysis={stored.analysis} />
      </section>
    </main>
  );
}
