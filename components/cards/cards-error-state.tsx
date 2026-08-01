"use client";

import {
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

type CardsErrorStateProps = Readonly<{
  message?: string;
  onRetry?: () => void;
}>;

export default function CardsErrorState({
  message = "We could not load your cards right now.",
  onRetry,
}: CardsErrorStateProps) {
  return (
    <section className="rounded-[30px] border border-rose-200 bg-white px-6 py-12 text-center shadow-sm">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertTriangle
          className="size-8"
          aria-hidden="true"
        />
      </div>

      <h2 className="mt-5 text-xl font-bold text-slate-950">
        Something went wrong
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {message}
      </p>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 text-sm font-bold text-white"
        >
          <RefreshCw
            className="size-4"
            aria-hidden="true"
          />
          Try again
        </button>
      ) : null}
    </section>
  );
}
