"use client";

type MonthlyExpensesFieldProps = {
  value: string;
  currency: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

function sanitizeMoney(value: string): string {
  const normalized = value
    .replace(",", ".")
    .replace(/[^\d.]/g, "");

  const [integerPart = "", ...decimalParts] =
    normalized.split(".");

  const decimals = decimalParts.join("").slice(0, 2);

  return decimalParts.length > 0
    ? `${integerPart}.${decimals}`
    : integerPart;
}

export default function MonthlyExpensesField({
  value,
  currency,
  error,
  disabled = false,
  onChange,
}: MonthlyExpensesFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        Existing monthly expenses
      </span>

      <div className="relative mt-2">
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(event) =>
            onChange(
              sanitizeMoney(event.target.value),
            )
          }
          disabled={disabled}
          placeholder="1,500"
          aria-invalid={Boolean(error)}
          className="min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 pr-20 text-sm font-semibold text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
        />

        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-bold text-slate-500">
          {currency}
        </span>
      </div>

      {error ? (
        <span className="mt-1.5 block text-xs font-semibold text-red-600">
          {error}
        </span>
      ) : (
        <span className="mt-1.5 block text-xs text-slate-500">
          Include recurring living costs and existing debt payments.
        </span>
      )}
    </label>
  );
}
