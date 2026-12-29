export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-lg border border-warn/30 bg-warn-soft px-4 py-3 text-[14px] leading-[1.55] text-ink"
    >
      <span
        className="mt-0.5 h-4 w-1 shrink-0 rounded-sm bg-warn"
        aria-hidden
      />
      <div className="flex flex-col items-start gap-3">{children}</div>
    </div>
  );
}
