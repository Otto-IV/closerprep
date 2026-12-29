export const inputClass =
  "w-full rounded-lg border border-rule-strong bg-surface px-4 py-3 outline-none transition placeholder:text-muted-soft focus:border-accent focus:ring-2 focus:ring-accent/15 disabled:bg-page disabled:text-muted";

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="eyebrow block text-muted">
        {label}
      </label>
      <div className="mt-3">{children}</div>
      {hint ? (
        <p className="mt-2 text-[13px] leading-[1.55] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
