export interface SectionHeadProps {
  index: string;
  eyebrow: string;
  title: string;
}

/** Cabeçalho editorial de seção: índice, sobrelinha e título. */
export function SectionHead({ index, eyebrow, title }: SectionHeadProps) {
  return (
    <div className="mb-4 flex items-baseline gap-3">
      <span className="nums text-xs text-faint">{index}</span>
      <span aria-hidden className="h-px w-6 bg-hairline" />
      <div>
        <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-muted">
          {eyebrow}
        </p>
        <h2 className="font-display text-xl font-medium text-ink">{title}</h2>
      </div>
    </div>
  );
}
