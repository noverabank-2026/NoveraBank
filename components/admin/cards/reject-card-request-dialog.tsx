"use client";

import { useState } from "react";

interface RejectCardRequestDialogProps {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export default function RejectCardRequestDialog({
  open,
  loading = false,
  onClose,
  onConfirm,
}: RejectCardRequestDialogProps) {
  const [reason, setReason] = useState("");

  if (!open) return null;

  const valid = reason.trim().length >= 5;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-slate-950">
          Reject card request
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Enter a clear reason. The customer will receive it by email.
        </p>

        <textarea
          value={reason}
          onChange={(event) =>
            setReason(event.target.value)
          }
          placeholder="Reason for rejection"
          className="mt-5 min-h-32 w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
        />

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onConfirm(reason.trim())
            }
            disabled={loading || !valid}
            className="rounded-2xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {loading ? "Rejecting..." : "Reject"}
          </button>
        </div>
      </div>
    </div>
  );
}
