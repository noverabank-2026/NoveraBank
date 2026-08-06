"use client";

import { useState } from "react";

interface RequestCardInformationDialogProps {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onConfirm: (message: string) => void;
}

export default function RequestCardInformationDialog({
  open,
  loading = false,
  onClose,
  onConfirm,
}: RequestCardInformationDialogProps) {
  const [message, setMessage] = useState("");

  if (!open) return null;

  const valid = message.trim().length >= 5;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-slate-950">
          Request additional information
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          The request remains pending. The customer will receive this message.
        </p>

        <textarea
          value={message}
          onChange={(event) =>
            setMessage(event.target.value)
          }
          placeholder="Explain what information is required"
          className="mt-5 min-h-36 w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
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
              onConfirm(message.trim())
            }
            disabled={loading || !valid}
            className="rounded-2xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send request"}
          </button>
        </div>
      </div>
    </div>
  );
}
