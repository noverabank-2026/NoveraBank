"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

interface SecurityErrorProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function SecurityError({
  error,
  reset,
}: SecurityErrorProps) {
  console.error("[SECURITY_PAGE_ERROR]", error);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <h1 className="mt-5 text-xl font-bold text-slate-900">
          Unable to load Security
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Something went wrong while loading this page.
        </p>

        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <RefreshCw className="h-4 w-4" />
          Try again
        </button>
      </div>
    </main>
  );
}
