"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { useEffect } from "react";

interface AnalyticsErrorProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function AnalyticsError({
  error,
  reset,
}: AnalyticsErrorProps) {
  useEffect(() => {
    console.error("[ANALYTICS_PAGE_ERROR]", {
      name: error.name,
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-10 sm:px-6">
      <section
        role="alert"
        className="w-full max-w-lg rounded-3xl border border-red-100 bg-white p-6 text-center shadow-sm sm:p-8"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle aria-hidden="true" className="h-7 w-7" />
        </div>

        <h1 className="mt-5 text-xl font-bold tracking-tight text-slate-950">
          Analytics could not be loaded
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          We could not retrieve your latest financial information. Your
          account data has not been changed.
        </p>

        {error.digest ? (
          <p className="mt-3 text-xs text-slate-400">
            Error reference: {error.digest}
          </p>
        ) : null}

        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          Try again
        </button>
      </section>
    </main>
  );
}
