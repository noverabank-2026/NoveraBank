"use client";

type AmountFieldProps = {
  value: string;
  currency: string;
  minimum?: number;
  maximum?: number;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

function sanitizeAmount(value: string): string {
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

export default function AmountField({
  value,
  currency,
  minimum,
  maximum,
  error,
  disabled = false,
  onChange,
}: AmountFieldProps) {
  const helpText =
    minimum !== undefined &&
    maximum !== undefined
      ? `Available amount: ${minimum.toLocaleString(
          "en-US",
        )}–${maximum.toLocaleString(
          "en-US",
        )} ${currency}`
      : null;

  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        Requested amount
      </span>

      <div className="relative mt-2">
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(event) =>
            onChange(
              sanitizeAmount(event.target.value),
            )
          }
          disabled={disabled}
          placeholder="10,000"
          aria-invalid={Boolean(error)}
          aria-describedby={
            error
              ? "loan-amount-error"
              : helpText
                ? "loan-amount-help"
                : undefined
          }
          className="min-h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 pr-20 text-xl font-black text-slate-950 outline-none transition placeholder:text-slate-300 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
        />

        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-bold text-slate-500">
          {currency}
        </span>
      </div>

      {error ? (
        <span
          id="loan-amount-error"
          className="mt-1.5 block text-xs font-semibold text-red-600"
        >
          {error}
        </span>
      ) : helpText ? (
        <span
          id="loan-amount-help"
          className="mt-1.5 block text-xs text-slate-500"
        >
          {helpText}
        </span>
      ) : null}
    </label>
  );
}
