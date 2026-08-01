"use client";

import { BadgeEuro, ChevronRight, Landmark } from "lucide-react";
import Link from "next/link";

import { formatCurrency } from "@/lib/dashboard/formatters";
import type { DashboardAccount } from "@/lib/dashboard/types";

type AccountListItemProps = {
  account: DashboardAccount;
};

export default function AccountListItem({
  account,
}: AccountListItemProps) {
  const Icon =
    account.currency === "EUR" ? BadgeEuro : Landmark;

  return (
    <Link
      href={`/accounts/${account.publicId}`}
      className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 transition hover:border-violet-200 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        <Icon className="size-5" aria-hidden="true" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold text-slate-950">
          {account.displayName}
        </span>
        <span className="mt-0.5 block text-sm text-slate-500">
          {account.maskedAccountNumber}
        </span>
      </span>

      <span className="text-right">
        <span className="block text-[15px] font-bold text-slate-950">
          {formatCurrency(
            account.availableBalance,
            account.currency,
          )}
        </span>
      </span>

      <ChevronRight
        className="size-5 shrink-0 text-slate-400"
        aria-hidden="true"
      />
    </Link>
  );
}
