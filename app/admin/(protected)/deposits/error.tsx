"use client";

import {
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import {
  useEffect,
} from "react";

type DepositsErrorProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function DepositsError({
  error,
  reset,
}: DepositsErrorProps) {
  useEffect(() => {
    console.error(
      "[ADMIN_DEPOSITS_PAGE_ERROR]",
      {
        message: error.message,
        digest: error.digest,
        stack:
          process.env.NODE_ENV ===
          "development"
            ? error.stack
            : undefined,
      },
    );
  }, [error]);

  return (
    <main className="flex min-h-[calc(100dvh-140px)] items-center justify-center bg-slate-50 p-4 sm:p-6">
      <section className="w-full max-w-xl overflow-hidden rounded-3xl border border-rose-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.12)]">
        <div className="border-b border-rose-100 bg-rose-50 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-rose-200 bg-white text-rose-700 shadow-sm">
              <AlertTriangle
                aria-hidden="true"
                className="size-6"
              />
            </span>

            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-rose-600">
                Deposit verification unavailable
              </p>

              <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-slate-950">
                We could not load this page
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                The deposit verification workspace encountered an unexpected error.
                No customer account or deposit balance has been modified.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div
            role="alert"
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-slate-400">
              Error details
            </p>

            <p className="mt-2 break-words text-sm font-semibold leading-6 text-slate-700">
              {error.message ||
                "An unexpected error occurred while loading the deposit page."}
            </p>

            {error.digest ? (
              <p className="mt-3 break-all text-xs text-slate-400">
                Reference: {error.digest}
              </p>
            ) : null}
          </div>

          <div className="mt-5 rounded-2xl border border-violet-100 bg-violet-50 p-4">
            <p className="text-sm font-bold text-violet-950">
              Your financial data remains protected
            </p>

            <p className="mt-1 text-sm leading-6 text-violet-700">
              This page only reads deposit information until an authorized
              administrator explicitly confirms an action.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                window.location.href =
                  "/admin/dashboard";
              }}
              className="min-h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Return to dashboard
            </button>

            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 text-sm font-extrabold text-white shadow-sm transition hover:bg-violet-800"
            >
              <RefreshCw
                aria-hidden="true"
                className="size-4"
              />
              Try again
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
