"use client";

import {
  ArrowDownToLine,
  RefreshCw,
} from "lucide-react";

type AdminDepositsHeaderProps = {
  totalItems: number;
  loading: boolean;
  onRefresh: () => void;
};

export default function AdminDepositsHeader({
  totalItems,
  loading,
  onRefresh,
}: AdminDepositsHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
            <ArrowDownToLine aria-hidden="true" className="size-5" />
          </span>

          <div>
            <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-slate-950">
              Deposit Verification
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Review customer payment proofs, confirm deposits and credit accounts securely.
            </p>
          </div>
        </div>

        <p className="mt-3 text-xs font-semibold text-slate-400">
          {totalItems.toLocaleString("en")} deposit request
          {totalItems === 1 ? "" : "s"}
        </p>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className={[
          "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4",
          "text-sm font-bold text-slate-700 shadow-sm transition",
          "hover:border-violet-300 hover:text-violet-700",
          "disabled:cursor-not-allowed disabled:opacity-60",
        ].join(" ")}
      >
        <RefreshCw
          aria-hidden="true"
          className={[
            "size-4",
            loading ? "animate-spin" : "",
          ].join(" ")}
        />
        Refresh
      </button>
    </header>
  );
}
