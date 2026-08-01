"use client";

import {
  AlertTriangle,
  CheckCircle2,
  FileQuestion,
  Loader2,
  XCircle,
} from "lucide-react";
import {
  useRouter,
} from "next/navigation";
import {
  useState,
} from "react";

type ActionMode =
  | "approve"
  | "reject"
  | "request-information"
  | null;

type KycReviewActionsProps = {
  caseId: string;
  disabled?: boolean;
};

type ApiResponse = {
  success?: boolean;
  message?: string;
  code?: string;
};

async function parseResponse(
  response: Response,
): Promise<ApiResponse> {
  return (await response
    .json()
    .catch(() => ({}))) as ApiResponse;
}

export default function KycReviewActions({
  caseId,
  disabled = false,
}: KycReviewActionsProps) {
  const router = useRouter();

  const [mode, setMode] =
    useState<ActionMode>(null);
  const [reason, setReason] =
    useState("");
  const [message, setMessage] =
    useState("");
  const [reviewNote, setReviewNote] =
    useState("");
  const [submitting, setSubmitting] =
    useState(false);
  const [feedback, setFeedback] =
    useState<string | null>(null);
  const [error, setError] =
    useState<string | null>(null);

  const closeDialog = () => {
    if (submitting) {
      return;
    }

    setMode(null);
    setReason("");
    setMessage("");
    setReviewNote("");
    setFeedback(null);
    setError(null);
  };

  const submitAction = async () => {
    if (!mode || submitting) {
      return;
    }

    setSubmitting(true);
    setError(null);
    setFeedback(null);

    const endpoint =
      mode === "approve"
        ? `/api/admin/kyc/${caseId}/approve`
        : mode === "reject"
          ? `/api/admin/kyc/${caseId}/reject`
          : `/api/admin/kyc/${caseId}/request-information`;

    const body =
      mode === "approve"
        ? {
            reviewNote:
              reviewNote.trim() || null,
          }
        : mode === "reject"
          ? {
              reason: reason.trim(),
              rejectionCode:
                "ADMIN_REJECTED",
              internalNote: null,
            }
          : {
              message: message.trim(),
            };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message ||
            "The KYC action could not be completed.",
        );
      }

      setFeedback(
        data.message ||
          "The KYC action was completed successfully.",
      );

      window.setTimeout(() => {
        closeDialog();
        router.refresh();
      }, 900);
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : "The KYC action could not be completed.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit =
    mode === "approve"
      ? true
      : mode === "reject"
        ? reason.trim().length >= 10
        : mode === "request-information"
          ? message.trim().length >= 10
          : false;

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setMode("approve")}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2
            className="size-4"
            aria-hidden="true"
          />
          Approve
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => setMode("reject")}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <XCircle
            className="size-4"
            aria-hidden="true"
          />
          Reject
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            setMode("request-information")
          }
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 text-sm font-bold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FileQuestion
            className="size-4"
            aria-hidden="true"
          />
          Request information
        </button>
      </div>

      {mode ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div
                className={[
                  "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                  mode === "approve"
                    ? "bg-emerald-50 text-emerald-600"
                    : mode === "reject"
                      ? "bg-rose-50 text-rose-600"
                      : "bg-amber-50 text-amber-700",
                ].join(" ")}
              >
                {mode === "approve" ? (
                  <CheckCircle2 className="size-5" />
                ) : mode === "reject" ? (
                  <AlertTriangle className="size-5" />
                ) : (
                  <FileQuestion className="size-5" />
                )}
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-950">
                  {mode === "approve"
                    ? "Approve verification"
                    : mode === "reject"
                      ? "Reject verification"
                      : "Request additional information"}
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  The customer will automatically receive an email after this action.
                </p>
              </div>
            </div>

            <div className="mt-5">
              {mode === "approve" ? (
                <textarea
                  value={reviewNote}
                  onChange={(event) =>
                    setReviewNote(
                      event.target.value,
                    )
                  }
                  placeholder="Optional internal review note"
                  rows={4}
                  className="w-full rounded-2xl border border-slate-200 p-4 text-sm text-slate-950 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                />
              ) : mode === "reject" ? (
                <textarea
                  value={reason}
                  onChange={(event) =>
                    setReason(event.target.value)
                  }
                  placeholder="Explain clearly why this verification was rejected"
                  rows={5}
                  className="w-full rounded-2xl border border-slate-200 p-4 text-sm text-slate-950 outline-none transition focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
                />
              ) : (
                <textarea
                  value={message}
                  onChange={(event) =>
                    setMessage(event.target.value)
                  }
                  placeholder="Explain which information or document the customer must provide"
                  rows={5}
                  className="w-full rounded-2xl border border-slate-200 p-4 text-sm text-slate-950 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                />
              )}

              {error ? (
                <p className="mt-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  {error}
                </p>
              ) : null}

              {feedback ? (
                <p className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  {feedback}
                </p>
              ) : null}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={closeDialog}
                disabled={submitting}
                className="min-h-12 rounded-2xl border border-slate-200 px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={submitAction}
                disabled={
                  submitting || !canSubmit
                }
                className={[
                  "inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50",
                  mode === "approve"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : mode === "reject"
                      ? "bg-rose-600 hover:bg-rose-700"
                      : "bg-amber-600 hover:bg-amber-700",
                ].join(" ")}
              >
                {submitting ? (
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                Confirm action
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
