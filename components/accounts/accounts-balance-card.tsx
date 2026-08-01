"use client";

import { Eye, EyeOff } from "lucide-react";
import { useAccountsBalanceVisibility } from "@/hooks/accounts/use-accounts-balance-visibility";
import type { AccountsTotals } from "@/lib/accounts/types";

type AccountsBalanceCardProps = Readonly<{ totals: AccountsTotals }>;

export default function AccountsBalanceCard({ totals }: AccountsBalanceCardProps) {
  const { isVisible, toggleVisibility } = useAccountsBalanceVisibility();

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-500 p-5 text-white shadow-[0_24px_60px_-30px_rgba(79,70,229,0.8)]">
      <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-10 left-10 size-36 rounded-full bg-fuchsia-300/20 blur-3xl" />
      <div className="relative">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-white/85">Total Balance</p>
          <button
            type="button"
            onClick={toggleVisibility}
            className="flex size-9 items-center justify-center rounded-full text-white/90 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label={isVisible ? "Hide balances" : "Show balances"}
          >
            {isVisible ? <Eye className="size-4" aria-hidden="true" /> : <EyeOff className="size-4" aria-hidden="true" />}
          </button>
        </div>
        <p className="mt-5 text-[38px] font-bold leading-none tracking-tight">
          {isVisible ? totals.formattedTotalBalance : "••••••"}
        </p>
        <p className="mt-3 text-sm text-white/75">All accounts</p>
        <div className="mt-5 grid grid-cols-2 divide-x divide-white/20 border-t border-white/15 pt-4">
          <div className="pr-4">
            <p className="text-xs text-white/70">Available Balance</p>
            <p className="mt-1 text-lg font-semibold">{isVisible ? totals.formattedAvailableBalance : "••••••"}</p>
          </div>
          <div className="pl-4">
            <p className="text-xs text-white/70">Blocked Funds</p>
            <p className="mt-1 text-lg font-semibold">{isVisible ? totals.formattedBlockedFunds : "••••••"}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
