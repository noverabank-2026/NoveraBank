"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useEffect } from "react";

type WithdrawErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function WithdrawError({
  error,
  reset,
}: WithdrawErrorProps) {
  useEffect(() => {
    console.error("[WITHDRAW_PAGE_ERROR]", error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <section className="w-full max-w-sm rounded-[24px] border border-slate-200 bg-white p-7 text-center shadow-xl shadow-slate-200/50">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="size-7" aria-hidden="true" />
        </span>

        <h1 className="mt-5 text-xl font-bold">
          Withdrawal page unavailable
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          We could not load this page. Please try again.
        </p>

        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 font-bold text-white"
        >
          <RotateCcw className="size-5" aria-hidden="true" />
          Try again
        </button>

        <Link
          href="/help"
          className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-slate-200 px-5 font-semibold text-slate-700"
        >
          Go to support
        </Link>
      </section>
    </main>
  );
}
