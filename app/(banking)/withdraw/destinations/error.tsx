"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { useEffect } from "react";

export default function WithdrawDestinationsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(
      "[WITHDRAW_DESTINATIONS_PAGE_ERROR]",
      error,
    );
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <section className="w-full max-w-md rounded-3xl border border-red-200 bg-white p-6 shadow-xl">
        <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="size-7" aria-hidden="true" />
        </span>

        <h1 className="mt-5 text-xl font-black text-slate-950">
          Something went wrong
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Withdrawal destinations could not be displayed. Please try again.
        </p>

        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 font-bold text-white transition hover:bg-violet-700"
        >
          <RotateCcw className="size-5" aria-hidden="true" />
          Try again
        </button>
      </section>
    </main>
  );
}
