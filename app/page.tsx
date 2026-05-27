import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="border-b border-zinc-200">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <span className="text-lg font-semibold tracking-tight">CloserPrep</span>
          <Link
            href="/analyze"
            className="text-sm font-medium text-zinc-700 hover:text-zinc-900"
          >
            Try it free
          </Link>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start px-6 py-20 sm:py-28">
        <p className="mb-4 text-sm font-medium uppercase tracking-wider text-zinc-500">
          For agency owners & B2B founders running their own sales
        </p>
        <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Get the call breakdown your sales coach would give you —
          <span className="text-zinc-500"> in 30 seconds.</span>
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-zinc-600">
          Paste a sales call transcript. Get an opinionated, timestamped breakdown of
          what worked, what missed, and exactly what to fix on the next call. No
          generic advice. No fluff.
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href="/analyze"
            className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-6 py-3 text-base font-medium text-white transition hover:bg-zinc-800"
          >
            Analyze a call
          </Link>
          <span className="text-sm text-zinc-500">
            3 analyses free. No signup. No card.
          </span>
        </div>

        <div className="mt-20 grid w-full gap-8 sm:grid-cols-3">
          <Step
            n="1"
            title="Paste your transcript"
            body="From Zoom, Fathom, Fireflies, Otter — anything. Plain text, VTT, or SRT."
          />
          <Step
            n="2"
            title="Get a structured breakdown"
            body="Phase-by-phase analysis. Six scoring dimensions. Specific moments quoted."
          />
          <Step
            n="3"
            title="Know what to fix"
            body="Concrete suggestions tied to specific moments. Try them on your next call."
          />
        </div>
      </section>

      <footer className="border-t border-zinc-200">
        <div className="mx-auto max-w-5xl px-6 py-6 text-sm text-zinc-500">
          © {new Date().getFullYear()} CloserPrep
        </div>
      </footer>
    </main>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div>
      <div className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-sm font-semibold text-zinc-700">
        {n}
      </div>
      <h3 className="text-base font-semibold text-zinc-900">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{body}</p>
    </div>
  );
}
