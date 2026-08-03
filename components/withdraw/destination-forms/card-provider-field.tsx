"use client";

import type { PaymentCardBrand } from "@/lib/withdraw/destinations/types";

const CARD_BRANDS: PaymentCardBrand[] = [
  "VISA",
  "MASTERCARD",
  "AMEX",
  "DISCOVER",
  "JCB",
  "UNIONPAY",
  "OTHER",
];

type CardProviderFieldProps = {
  value: PaymentCardBrand;
  onChange: (value: PaymentCardBrand) => void;
  error?: string;
  disabled?: boolean;
};

export default function CardProviderField({
  value,
  onChange,
  error,
  disabled = false,
}: CardProviderFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        Card brand
      </span>
      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value as PaymentCardBrand)
        }
        disabled={disabled}
        className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
      >
        {CARD_BRANDS.map((brand) => (
          <option key={brand} value={brand}>
            {brand.replaceAll("_", " ")}
          </option>
        ))}
      </select>
      {error ? (
        <span className="mt-1 block text-xs font-medium text-red-600">
          {error}
        </span>
      ) : null}
    </label>
  );
}
