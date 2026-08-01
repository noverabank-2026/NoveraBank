"use client";

import { ChevronDown } from "lucide-react";

import AccountCard from "@/components/withdraw/account-card";
import type { WithdrawalAccountView } from "@/types/withdraw";

type AccountSelectorProps = {
  accounts: WithdrawalAccountView[];
  selectedAccountId: string | null;
  onChange: (accountId: string) => void;
  disabled?: boolean;
};

export default function AccountSelector({
  accounts,
  selectedAccountId,
  onChange,
  disabled = false,
}: AccountSelectorProps) {
  const selected =
    accounts.find((account) => account.id === selectedAccountId) ??
    accounts[0] ??
    null;

  if (!selected) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
        No eligible account is available.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <AccountCard account={selected} />

      {accounts.length > 1 ? (
        <label className="relative block">
          <span className="sr-only">Choose source account</span>
          <select
            value={selected.id}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
            className="min-h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 pr-11 text-sm font-semibold text-slate-800 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:opacity-50"
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.displayName} · {account.currency}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
        </label>
      ) : null}
    </div>
  );
}
