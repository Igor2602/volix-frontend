export type StatTone = "neutral" | "positive" | "negative";

const accentByTone: Record<StatTone, string> = {
  neutral: "bg-accent/60",
  positive: "bg-profit/70",
  negative: "bg-loss/70",
};

const valueColorByTone: Record<StatTone, string> = {
  neutral: "text-ink",
  positive: "text-profit",
  negative: "text-loss",
};

export interface StatCardProps {
  label: string;
  value: string;
  caption?: string;
  tone?: StatTone;
  /** Índice para escalonar a animação de entrada. */
  index?: number;
}

/**
 * Cartão de indicador genérico e reutilizável. É agnóstico ao domínio: recebe
 * rótulo, valor já formatado, legenda opcional e um "tom" semântico.
 * O valor usa container queries (`cqi`) para escalar com a largura do card,
 * então números longos como "R$ 1.712.483,00" nunca estouram.
 */
export function StatCard({
  label,
  value,
  caption,
  tone = "neutral",
  index = 0,
}: StatCardProps) {
  return (
    <article
      className="rise group @container relative overflow-hidden rounded-2xl border border-hairline bg-surface p-5 shadow-[0_1px_3px_rgba(28,24,19,0.04)] transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(28,24,19,0.07)] sm:p-6"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <span
        aria-hidden
        className={`absolute inset-x-0 top-0 h-[3px] ${accentByTone[tone]}`}
      />
      <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-muted">
        {label}
      </p>
      <p
        className={`nums mt-4 truncate font-display font-medium leading-none tracking-tight text-[clamp(1.125rem,6.5cqi,2.05rem)] ${valueColorByTone[tone]}`}
      >
        {value}
      </p>
      {caption ? (
        <p className="mt-3 text-xs text-faint">{caption}</p>
      ) : null}
    </article>
  );
}
