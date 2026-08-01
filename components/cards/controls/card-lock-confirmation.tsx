"use client";

import {
  AlertTriangle,
  Loader2,
  LockKeyhole,
  X,
} from "lucide-react";
import {
  useState,
} from "react";

type CardLockConfirmationProps = Readonly<{
  open: boolean;
  cardLast4: string;
  loading?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: (
    reason?: string,
  ) => Promise<void> | void;
}>;

export default function CardLockConfirmation({
  open,
  cardLast4,
  loading = false,
  error,
  onCancel,
  onConfirm,
}: CardLockConfirmationProps) {
  const [reason, setReason] =
    useState("");

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lock-card-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertTriangle
              className="size-6"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close confirmation"
            className="flex size-10 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X
              className="size-5"
              aria-hidden="true"
            />
          </button>
        </div>

        <h2
          id="lock-card-title"
          className="mt-5 text-2xl font-bold text-slate-950"
        >
          Lock card ending in {cardLast4}?
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          New payments and cash withdrawals may be declined until you unlock the card.
        </p>

        <div className="mt-5">
          <label
            htmlFor="card-lock-reason"
            className="text-sm font-bold text-slate-900"
          >
            Reason
            <span className="ml-1 font-normal text-slate-400">
              (optional)
            </span>
          </label>

          <textarea
            id="card-lock-reason"
            value={reason}
            disabled={loading}
            maxLength={500}
            onChange={(event) =>
              setReason(event.target.value)
            }
            placeholder="For example: card temporarily misplaced"
            className="mt-2 min-h-28 w-full resize-none rounded-2xl border border-slate-200 p-4 text-sm text-slate-950 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          />
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="min-h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              void onConfirm(
                reason.trim() || undefined,
              )
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 text-sm font-bold text-white disabled:opacity-50"
          >
            {loading ? (
              <Loader2
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <LockKeyhole
                className="size-4"
                aria-hidden="true"
              />
            )}
            Lock card
          </button>
        </div>
      </div>
    </div>
  );
}
