"use client";

type BicFieldProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
};

export default function BicField({
  value,
  onChange,
  error,
  disabled = false,
}: BicFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        BIC / SWIFT
      </span>
      <input
        type="text"
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value
              .replace(/[^a-zA-Z0-9]/g, "")
              .toUpperCase()
              .slice(0, 11),
          )
        }
        disabled={disabled}
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        placeholder="NOVRDEFFXXX"
        className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 font-mono text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
      />
      {error ? (
        <span className="mt-1 block text-xs font-medium text-red-600">
          {error}
        </span>
      ) : null}
    </label>
  );
}
