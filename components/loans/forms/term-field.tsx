"use client";

type TermFieldProps = {
  value: number | null;
  options: readonly number[];
  error?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
};

function formatTerm(months: number): string {
  if (months < 12) {
    return `${months} months`;
  }

  if (months % 12 === 0) {
    const years = months / 12;
    return `${years} ${years === 1 ? "year" : "years"}`;
  }

  return `${months} months`;
}

export default function TermField({
  value,
  options,
  error,
  disabled = false,
  onChange,
}: TermFieldProps) {
  return (
    <fieldset>
      <legend className="text-sm font-bold text-slate-900">
        Loan term
      </legend>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((months) => {
          const selected = value === months;

          return (
            <button
              key={months}
              type="button"
              onClick={() => onChange(months)}
              disabled={disabled}
              aria-pressed={selected}
              className={[
                "min-h-12 rounded-2xl border px-3 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                selected
                  ? "border-violet-600 bg-violet-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-violet-300",
              ].join(" ")}
            >
              {formatTerm(months)}
            </button>
          );
        })}
      </div>

      {error ? (
        <span className="mt-1.5 block text-xs font-semibold text-red-600">
          {error}
        </span>
      ) : null}
    </fieldset>
  );
}
