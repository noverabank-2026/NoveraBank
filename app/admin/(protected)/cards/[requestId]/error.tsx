"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { useEffect } from "react";

type AdminCardRequestErrorProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function AdminCardRequestError({
  error,
  reset,
}: AdminCardRequestErrorProps) {
  useEffect(() => {
    console.error(
      "[ADMIN_CARD_REQUEST_DETAILS_PAGE_ERROR]",
      error,
    );
  }, [error]);

  return (
    <main className="flex min-h-[70vh] w-full items-center justify-center px-4 py-10 sm:px-6">
      <section className="w-full max-w-lg rounded-3xl border border-red-500/20 bg-white/[0.04] p-6 text-center shadow-2xl shadow-black/10 sm:p-8">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
          <AlertTriangle
            aria-hidden="true"
            className="size-7"
          />
        </div>

        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-white">
          Unable to load this card request
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          The physical card request details could
          not be loaded. The request may no longer
          exist, or the server may be temporarily
          unavailable.
        </p>

        {error.digest ? (
          <p className="mt-4 text-xs text-slate-500">
            Error reference: {error.digest}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            <RefreshCw
              aria-hidden="true"
              className="size-4"
            />

            Try Again
          </button>

          <Link
            href="/admin/cards"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-4"
            />

            Back to Requests
          </Link>
        </div>
      </section>
    </main>
  );
}