"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

type TransferErrorStateProps = Readonly<{
  title?: string;
  description?: string;
  onRetry?: () => void;
}>;

export default function TransferErrorState({
  title = "Unable to load transfers",
  description = "We could not load this transfer experience right now. Please try again.",
  onRetry,
}: TransferErrorStateProps) {
  return (
    <div className="rounded-3xl border border-rose-200 bg-white p-6 text-center shadow-sm">
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </div>

      <h2 className="mt-4 text-xl font-bold text-slate-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 text-sm font-bold text-white"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </button>
      ) : null}
    </div>
  );
}
