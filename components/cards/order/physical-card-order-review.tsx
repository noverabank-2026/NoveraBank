"use client";

import {
  ArrowLeft,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import PhysicalCardOrderSummary from "@/components/cards/order/physical-card-order-summary";

type PhysicalCardOrderReviewProps = Readonly<{
  summary: React.ComponentProps<
    typeof PhysicalCardOrderSummary
  >;
  confirming?: boolean;
  error?: string | null;
  onBack: () => void;
  onConfirm: () => Promise<void> | void;
}>;

export default function PhysicalCardOrderReview({
  summary,
  confirming = false,
  error,
  onBack,
  onConfirm,
}: PhysicalCardOrderReviewProps) {
  return (
    <div className="space-y-5">
      <PhysicalCardOrderSummary
        {...summary}
      />

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </div>
      ) : null}

      <div className="flex gap-3 rounded-2xl bg-violet-50 p-4 text-violet-800">
        <ShieldCheck
          className="mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />

        <p className="text-xs leading-5">
          Your request will be verified again before it is stored and submitted.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={confirming}
          onClick={onBack}
          className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 disabled:opacity-50"
        >
          <ArrowLeft
            className="size-4"
            aria-hidden="true"
          />
          Edit
        </button>

        <button
          type="button"
          disabled={confirming}
          onClick={() => void onConfirm()}
          className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 text-sm font-bold text-white disabled:opacity-50"
        >
          {confirming ? (
            <Loader2
              className="size-4 animate-spin"
              aria-hidden="true"
            />
          ) : null}
          Confirm order
        </button>
      </div>
    </div>
  );
}
