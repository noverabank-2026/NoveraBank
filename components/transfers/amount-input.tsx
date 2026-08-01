"use client";

type AmountInputProps = Readonly<{
  value: string;
  currency: string;
  amountInWords?: string | null;
  error?: string | null;
  onChange: (value: string) => void;
}>;

function sanitizeAmount(value: string): string {
  const normalized = value.replace(",", ".").replace(/[^\d.]/g, "");
  const [whole = "", ...decimalParts] = normalized.split(".");
  const decimals = decimalParts.join("").slice(0, 2);

  if (!normalized.includes(".")) {
    return whole.slice(0, 12);
  }

  return `${whole.slice(0, 12)}.${decimals}`;
}

export default function AmountInput({
  value,
  currency,
  amountInWords,
  error,
  onChange,
}: AmountInputProps) {
  return (
    <div>
      <label className="block text-sm font-bold text-slate-950">
        Amount
        <span className="relative mt-3 block">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-950">
            {currency === "EUR" ? "€" : currency}
          </span>
          <input
            value={value}
            onChange={(event) => onChange(sanitizeAmount(event.target.value))}
            inputMode="decimal"
            placeholder="0.00"
            className="min-h-16 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-24 text-3xl font-bold text-slate-950 outline-none transition placeholder:text-slate-300 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            aria-invalid={Boolean(error)}
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700">
            {currency}
          </span>
        </span>
      </label>

      {error ? (
        <p className="mt-2 text-sm font-medium text-rose-600" role="alert">
          {error}
        </p>
      ) : amountInWords ? (
        <p className="mt-2 text-sm text-slate-500">{amountInWords}</p>
      ) : null}
    </div>
  );
}
