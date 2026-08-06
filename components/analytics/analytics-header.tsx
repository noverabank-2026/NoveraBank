"use client";

import { CalendarDays, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function AnalyticsHeader() {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  function refreshAnalytics() {
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-violet-600">
          Novera insights
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Analytics
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Review your balances, account activity, cards and active loans.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500 shadow-sm sm:flex">
          <CalendarDays aria-hidden="true" className="h-4 w-4" />
          Live data
        </div>

        <button
          type="button"
          onClick={refreshAnalytics}
          disabled={isRefreshing}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>
    </header>
  );
}
