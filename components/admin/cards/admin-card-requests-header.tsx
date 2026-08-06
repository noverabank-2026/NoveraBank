"use client";

import { CreditCard, RefreshCw } from "lucide-react";

interface AdminCardRequestsHeaderProps {
  total: number;
  loading?: boolean;
  onRefresh?: () => void;
}

export default function AdminCardRequestsHeader({
  total,
  loading = false,
  onRefresh,
}: AdminCardRequestsHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
          <CreditCard className="size-6" />
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Physical Card Requests
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review, approve and track customer physical card requests.
          </p>
          <p className="mt-2 text-xs font-semibold text-slate-400">
            {total} request{total === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {onRefresh ? (
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`size-4 ${
              loading ? "animate-spin" : ""
            }`}
          />
          Refresh
        </button>
      ) : null}
    </header>
  );
}
