"use client";

import { ChevronDown } from "lucide-react";
import { useAccountsPeriod } from "@/hooks/accounts/use-accounts-period";
import type { AccountsPeriod } from "@/lib/accounts/types";

type AccountsPeriodSelectorProps = Readonly<{ initialPeriod: AccountsPeriod }>;

export default function AccountsPeriodSelector({ initialPeriod }: AccountsPeriodSelectorProps) {
  const { period, setPeriod } = useAccountsPeriod(initialPeriod);

  return (
    <label className="relative">
      <span className="sr-only">Select analytics period</span>
      <select
        value={period}
        onChange={(event) => setPeriod(event.target.value as AccountsPeriod)}
        className="min-h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 text-sm font-semibold text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
      >
        <option value="THIS_MONTH">This Month</option>
        <option value="LAST_MONTH">Last Month</option>
        <option value="LAST_3_MONTHS">Last 3 Months</option>
        <option value="THIS_YEAR">This Year</option>
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
    </label>
  );
}
