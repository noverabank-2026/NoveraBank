"use client";

import { useState } from "react";

interface ApproveCardRequestDialogProps {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onConfirm: (note?: string) => void;
}

export default function ApproveCardRequestDialog({
  open,
  loading = false,
  onClose,
  onConfirm,
}: ApproveCardRequestDialogProps) {
  const [note, setNote] = useState("");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-slate-950">
          Approve card request
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          This will approve the physical card request and notify the customer.
        </p>

        <textarea
          value={note}
          onChange={(event) =>
            setNote(event.target.value)
          }
          placeholder="Internal note (optional)"
          className="mt-5 min-h-28 w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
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
              onConfirm(note.trim() || undefined)
            }
            disabled={loading}
            className="rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? "Approving..." : "Approve"}
          </button>
        </div>
      </div>
    </div>
  );
}
