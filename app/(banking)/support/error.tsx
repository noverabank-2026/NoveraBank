"use client";

import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

type SupportErrorPageProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function SupportErrorPage({
  error,
  reset,
}: SupportErrorPageProps) {
  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <section className="rounded-[24px] border border-rose-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <AlertCircle
                className="size-5"
                aria-hidden="true"
              />
            </span>

            <div>
              <h1 className="text-lg font-bold text-slate-950">
                Support unavailable
              </h1>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                {error.message ||
                  "The support page could not be loaded."}
              </p>

              <button
                type="button"
                onClick={reset}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
              >
                <RefreshCw
                  className="size-4"
                  aria-hidden="true"
                />
                Try again
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
