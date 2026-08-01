"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import CurrencySelector from "@/components/dashboard/currency-selector";
import IbanRow from "@/components/dashboard/iban-row";
import type { DashboardAccount, DashboardTotals } from "@/lib/dashboard/types";

type BalanceCardProps = {
  totals: DashboardTotals;
  primaryAccount: DashboardAccount | null;
};

export default function BalanceCard({
  totals,
  primaryAccount,
}: BalanceCardProps) {
  const [visible, setVisible] = useState(true);

  return (
    <section className="px-5 pt-4">
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-500 p-5 text-white shadow-[0_24px_60px_-28px_rgba(79,70,229,0.85)]">
        <div className="pointer-events-none absolute -right-10 top-20 size-44 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-12 -top-12 size-36 rounded-full bg-fuchsia-300/20 blur-3xl" />

        <div className="relative flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-medium text-white/85">
                Total Balance
              </span>
              <button
                type="button"
                onClick={() => setVisible((value) => !value)}
                className="flex size-9 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label={visible ? "Hide balance" : "Show balance"}
              >
                {visible ? (
                  <Eye className="size-4" aria-hidden="true" />
                ) : (
                  <EyeOff className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <p className="mt-4 text-[38px] font-bold leading-none tracking-tight">
              {visible ? totals.formattedTotalBalance : "••••••"}
            </p>
          </div>

          <CurrencySelector currency={totals.currency} />
        </div>

        <div className="relative mt-7">
          <p className="text-sm text-white/75">
            Available Balance
          </p>
          <p className="mt-1 text-xl font-semibold">
            {visible
              ? totals.formattedAvailableBalance
              : "••••••"}
          </p>
        </div>

        <IbanRow iban={primaryAccount?.iban ?? null} />
      </div>
    </section>
  );
}
