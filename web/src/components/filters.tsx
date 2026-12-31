"use client";

type Props = { label: string; options: string[]; value: string; onChange: (value: string) => void };

export function Filters({ label, options, value, onChange }: Props) {
  if (options.length < 2) return null;
  return (
    <div className="filters" role="group" aria-label={label}>
      {["All", ...options].map((name) => (
        <button key={name} type="button" aria-pressed={value === name} onClick={() => onChange(name)}>{name}</button>
      ))}
    </div>
  );
}
