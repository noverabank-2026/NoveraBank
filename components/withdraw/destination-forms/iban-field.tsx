"use client";

type IbanFieldProps = {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
};

function formatIban(value: string): string {
  return value
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 34)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

export default function IbanField({
  value,
  onChange,
  error,
  disabled = false,
}: IbanFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">IBAN</span>
      <input
        type="text"
        inputMode="text"
        value={value}
        onChange={(event) => onChange(formatIban(event.target.value))}
        disabled={disabled}
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        placeholder="DE89 3704 0044 0532 0130 00"
        className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 font-mono text-sm tracking-wide text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
      />
      {error ? (
        <span className="mt-1 block text-xs font-medium text-red-600">
          {error}
        </span>
      ) : null}
    </label>
  );
}
