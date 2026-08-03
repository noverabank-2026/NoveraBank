"use client";

import {
  LOAN_SUPPORTED_CURRENCIES,
} from "@/lib/loans/constants";

export type LoanCurrency =
  (typeof LOAN_SUPPORTED_CURRENCIES)[number];

type CurrencyFieldProps = {
  value: LoanCurrency;
  error?: string;
  disabled?: boolean;
  onChange: (value: LoanCurrency) => void;
};

export default function CurrencyField({
  value,
  error,
  disabled = false,
  onChange,
}: CurrencyFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        Currency
      </span>

      <select
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value as LoanCurrency,
          )
        }
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-950 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
      >
        {LOAN_SUPPORTED_CURRENCIES.map(
          (currency) => (
            <option
              key={currency}
              value={currency}
            >
              {currency}
            </option>
          ),
        )}
      </select>

      {error ? (
        <span className="mt-1.5 block text-xs font-semibold text-red-600">
          {error}
        </span>
      ) : null}
    </label>
  );
}
