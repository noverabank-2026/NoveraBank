"use client";

import {
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
};

export default function ErrorState({
  title = "Unable to load loans",
  message,
  onRetry,
  retryLabel = "Try Again",
}: ErrorStateProps) {
  return (
    <section className="rounded-[24px] border border-red-200 bg-red-50 p-5">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
          <AlertTriangle
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="text-base font-black text-red-900">
            {title}
          </h2>

          <p
            role="alert"
            className="mt-2 text-sm leading-6 text-red-700"
          >
            {message}
          </p>
        </div>
      </div>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-red-600 px-4 text-sm font-black text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
        >
          <RefreshCw
            className="size-4"
            aria-hidden="true"
          />
          {retryLabel}
        </button>
      ) : null}
    </section>
  );
}
