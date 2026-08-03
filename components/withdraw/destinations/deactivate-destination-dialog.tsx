"use client";

import { PauseCircle, X } from "lucide-react";

type DeactivateDestinationDialogProps = {
  open: boolean;
  destinationName: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeactivateDestinationDialog({
  open,
  destinationName,
  loading = false,
  onClose,
  onConfirm,
}: DeactivateDestinationDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deactivate-destination-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-4 sm:items-center"
    >
      <div className="w-full max-w-sm rounded-[24px] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <PauseCircle className="size-6" aria-hidden="true" />
          </span>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
            className="inline-flex size-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="deactivate-destination-title"
          className="mt-5 text-lg font-bold text-slate-950"
        >
          Deactivate destination?
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          {destinationName} will remain saved but cannot be used until it is reactivated.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="min-h-12 rounded-2xl border border-slate-200 px-4 font-bold text-slate-700"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="min-h-12 rounded-2xl bg-amber-500 px-4 font-bold text-white disabled:opacity-60"
          >
            {loading
              ? "Deactivating..."
              : "Deactivate"}
          </button>
        </div>
      </div>
    </div>
  );
}
