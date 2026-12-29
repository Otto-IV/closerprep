import Link from "next/link";
import { Arrow } from "./button";

const CONTACT_EMAIL = "roman@closerprep.com";

// Header, footer and layout for every page. `action` sits on the right side of
// the header.
export function PageShell({
  action,
  children,
}: {
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="border-b border-rule">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-[16px] font-semibold tracking-[-0.01em] text-ink"
          >
            closerprep<span className="text-accent">.</span>
          </Link>
          {action}
        </div>
      </header>

      <main className="flex flex-1 flex-col">{children}</main>

      <footer className="border-t border-rule">
        <div className="eyebrow mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 py-7 text-muted sm:flex-row sm:items-center">
          <span>© 2026 CloserPrep</span>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="transition hover:text-ink"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </footer>
    </>
  );
}

export function HeaderLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group eyebrow inline-flex items-center gap-2 text-muted transition hover:text-ink"
    >
      {children}
      <Arrow />
    </Link>
  );
}

// Title block for the narrow pages (analyze, pricing, sign-in).
export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <p className="eyebrow text-muted">{eyebrow}</p>
      <h1 className="mt-6 text-[36px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[48px] sm:leading-[1.02]">
        {title}
      </h1>
      {children ? (
        <p className="mt-6 max-w-[34rem] text-[16px] leading-[1.65] text-ink-soft sm:text-[17px]">
          {children}
        </p>
      ) : null}
    </>
  );
}
