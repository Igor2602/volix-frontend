export function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      type="search"
      placeholder="Buscar por nome..."
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Buscar produto por nome"
      className="w-full max-w-xs rounded-md border border-gray-300 px-3 py-2 text-sm"
    />
  );
}
