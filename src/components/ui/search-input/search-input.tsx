export function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        type="search"
        placeholder="Buscar por nome…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Buscar produto por nome"
        className="w-full rounded-lg border border-hairline bg-paper/60 py-2 pl-9 pr-3 text-sm text-ink placeholder:text-faint outline-none transition focus:border-accent/50 focus:bg-surface focus:ring-2 focus:ring-accent/15 [&::-webkit-search-cancel-button]:cursor-pointer"
      />
    </div>
  );
}
