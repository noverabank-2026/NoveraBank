"use client";

import {
  CircleAlert,
  RefreshCw,
} from "lucide-react";

export default function PaymentSettingsError({
  error,
  reset,
}: {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <section className="w-full max-w-lg rounded-[26px] border border-red-200 bg-white p-6 text-center shadow-sm">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <CircleAlert
            className="size-7"
            aria-hidden="true"
          />
        </span>

        <h1 className="mt-5 text-xl font-black text-slate-950">
          Payment settings unavailable
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          {error.message ||
            "An unexpected error occurred while loading payment settings."}
        </p>

        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 text-sm font-black text-white transition hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          <RefreshCw
            className="size-4"
            aria-hidden="true"
          />
          Try Again
        </button>
      </section>
    </div>
  );
}
