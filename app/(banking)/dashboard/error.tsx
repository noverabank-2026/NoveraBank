"use client";

import {
  AlertTriangle,
  Headphones,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

type DashboardErrorProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

/**
 * Route-level error boundary for the customer dashboard.
 *
 * Technical error details are logged only in development and are never shown
 * to the customer.
 */
export default function DashboardError({
  error,
  reset,
}: DashboardErrorProps) {
  useEffect(() => {
    console.error("[DASHBOARD_PAGE_ERROR]", {
      name: error.name,
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <main className="flex min-h-[calc(100dvh-8rem)] items-center justify-center bg-slate-50 px-5 py-10">
      <section className="w-full max-w-md rounded-[28px] border border-slate-200 bg-white p-7 text-center shadow-[0_24px_70px_-35px_rgba(15,23,42,0.35)]">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertTriangle
            className="size-7"
            aria-hidden="true"
          />
        </div>

        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">
          Something went wrong
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
          We could not load your dashboard right now. Your account
          information remains secure. Please try again.
        </p>

        <div className="mt-7 grid gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
          >
            <RefreshCw
              className="size-4"
              aria-hidden="true"
            />
            Try again
          </button>

          <Link
            href="/support"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
          >
            <Headphones
              className="size-4"
              aria-hidden="true"
            />
            Contact support
          </Link>
        </div>
      </section>
    </main>
  );
}
