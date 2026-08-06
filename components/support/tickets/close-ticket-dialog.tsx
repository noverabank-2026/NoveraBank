"use client";

import {
  AlertTriangle,
  LoaderCircle,
  X,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";

type CloseTicketDialogProps = {
  open: boolean;
  ticketId: string;
  ticketNumber: string;
  onClose: () => void;
  onClosed?: () => void;
};

export default function CloseTicketDialog({
  open,
  ticketId,
  ticketNumber,
  onClose,
  onClosed,
}: CloseTicketDialogProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!open) {
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  async function handleConfirm() {
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/support/tickets/${ticketId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "include",
          cache: "no-store",
          body: JSON.stringify({
            status: "CLOSED",
          }),
        },
      );

      const payload = (await response
        .json()
        .catch(() => null)) as
        | {
            success?: boolean;
            message?: string;
          }
        | null;

      if (!response.ok || payload?.success !== true) {
        throw new Error(
          payload?.message ??
            "The support request could not be closed.",
        );
      }

      onClosed?.();
      onClose();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The support request could not be closed.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="close-ticket-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="w-full max-w-md rounded-[26px] border border-slate-200 bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <AlertTriangle
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex size-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X
              className="size-5"
              aria-hidden="true"
            />
          </button>
        </div>

        <h2
          id="close-ticket-title"
          className="mt-5 text-xl font-bold text-slate-950"
        >
          Close support request?
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          You are about to close request{" "}
          <strong>{ticketNumber}</strong>. You will not
          be able to send another reply after it is
          closed.
        </p>

        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleConfirm()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
                Closing...
              </>
            ) : (
              "Close request"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
