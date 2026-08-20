"use client";

import {
  LoaderCircle,
  X,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";

type DialogProps = {
  open: boolean;
  loading: boolean;
  depositReference: string;
  onClose: () => void;
  onConfirm: (value: string) => Promise<void>;
};

export default function MarkDepositUnconfirmedDialog({
  open,
  loading,
  depositReference,
  onClose,
  onConfirm,
}: DialogProps) {
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!open) {
      setValue("");
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const canSubmit = value.trim().length >= 5;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="dialog-title"
              className="text-xl font-extrabold tracking-[-0.03em] text-slate-950"
            >
              Mark payment as unconfirmed
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Use this when the submitted proof does not allow the payment to be verified. No funds will be credited.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-50"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div className="mt-5 rounded-xl bg-slate-50 p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
            Deposit reference
          </p>
          <p className="mt-1 text-sm font-extrabold text-slate-900">
            {depositReference}
          </p>
        </div>

        <label className="mt-5 block">
          <span className="text-sm font-bold text-slate-800">
            Reason
          </span>
          <textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            rows={5}
            maxLength={2000}
            placeholder="Explain why the payment could not be confirmed."
            className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          />
          <p className="mt-1 text-right text-xs text-slate-400">
            {value.length}/2000
          </p>
        </label>

        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => void onConfirm(value.trim())}
            disabled={!canSubmit || loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 px-5 text-sm font-extrabold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : null}
            Mark as unconfirmed
          </button>
        </div>
      </div>
    </div>
  );
}
