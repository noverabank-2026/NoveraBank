"use client";

import { BadgeEuro } from "lucide-react";

import AmountInWords from "@/components/withdraw/amount-in-words";
import CurrencySelector from "@/components/withdraw/currency-selector";

type AmountInputProps = {
  value: string;
  currency: string;
  onChange: (value: string) => void;
  error?: string | null;
  disabled?: boolean;
};

export default function AmountInput({
  value,
  currency,
  onChange,
  error,
  disabled = false,
}: AmountInputProps) {
  return (
    <div>
      <label
        htmlFor="withdraw-amount"
        className="text-base font-bold text-slate-950"
      >
        Enter Amount
      </label>

      <div className="mt-3 flex min-h-24 items-center rounded-2xl border border-slate-200 bg-white px-4 shadow-sm focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-100">
        <BadgeEuro className="mr-2 size-8 shrink-0 text-slate-900" />

        <input
          id="withdraw-amount"
          inputMode="decimal"
          type="text"
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          className="min-w-0 flex-1 bg-transparent text-4xl font-bold tracking-tight text-slate-950 outline-none disabled:opacity-50"
        />

        <CurrencySelector value={currency} disabled />
      </div>

      <div className="mt-2">
        {error ? (
          <p className="px-4 text-sm font-medium text-red-600">
            {error}
          </p>
        ) : (
          <AmountInWords amount={value} currency={currency} />
        )}
      </div>
    </div>
  );
}
