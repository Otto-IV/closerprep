import Link from "next/link";

const buttonClass =
  "group inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_8px_24px_-12px_rgba(31,68,255,0.55)] transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-rule-strong disabled:text-muted disabled:shadow-none";

export function Button({
  busy = false,
  children,
  ...props
}: React.ComponentProps<"button"> & { busy?: boolean }) {
  return (
    <button className={buttonClass} {...props}>
      {children}
      {busy ? null : <Arrow />}
    </button>
  );
}

export function ButtonLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={buttonClass}>
      {children}
      <Arrow />
    </Link>
  );
}

// Nudges right when the surrounding `group` is hovered.
export function Arrow() {
  return (
    <span className="transition group-hover:translate-x-0.5" aria-hidden>
      →
    </span>
  );
}
