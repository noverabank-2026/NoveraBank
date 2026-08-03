"use client";

import type { MobileWalletProvider } from "@/lib/withdraw/destinations/types";

const PROVIDERS: MobileWalletProvider[] = [
  "PAYPAL",
  "REVOLUT",
  "WISE",
  "APPLE_PAY",
  "GOOGLE_PAY",
  "OTHER",
];

type MobileWalletProviderFieldProps = {
  value: MobileWalletProvider;
  onChange: (value: MobileWalletProvider) => void;
  error?: string;
  disabled?: boolean;
};

export default function MobileWalletProviderField({
  value,
  onChange,
  error,
  disabled = false,
}: MobileWalletProviderFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-900">
        Wallet provider
      </span>
      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value as MobileWalletProvider)
        }
        disabled={disabled}
        className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-950 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
      >
        {PROVIDERS.map((provider) => (
          <option key={provider} value={provider}>
            {provider.replaceAll("_", " ")}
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
