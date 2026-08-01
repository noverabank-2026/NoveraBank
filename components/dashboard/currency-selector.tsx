"use client";

import { ChevronDown } from "lucide-react";

type CurrencySelectorProps = {
  currency: string;
};

export default function CurrencySelector({
  currency,
}: CurrencySelectorProps) {
  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      aria-label={`Current currency: ${currency}`}
    >
      <span>{currency === "EUR" ? "Euro" : currency}</span>
      <ChevronDown className="size-4" aria-hidden="true" />
    </button>
  );
}
