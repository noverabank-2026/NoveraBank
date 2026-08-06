"use client";

import {
  CheckCircle2,
  CircleHelp,
  LoaderCircle,
  PackageCheck,
  Send,
  XCircle,
} from "lucide-react";
import {
  useCallback,
  useState,
} from "react";

import type {
  AdminCardRequestActionInput,
  AdminCardRequestDetail,
} from "@/lib/admin/cards/types";

import ApproveCardRequestDialog from "./approve-card-request-dialog";
import RejectCardRequestDialog from "./reject-card-request-dialog";
import RequestCardInformationDialog from "./request-card-information-dialog";
import UpdateCardShippingDialog from "./update-card-shipping-dialog";

interface AdminCardRequestActionsProps {
  request: AdminCardRequestDetail;
  onUpdated: (
    request: AdminCardRequestDetail,
  ) => void;
}

type DialogName =
  | "approve"
  | "reject"
  | "information"
  | "shipping"
  | null;

type ActionEmailResult = {
  attempted: boolean;
  sent: boolean;
  error: string | null;
};

type ActionApiSuccessResponse = {
  success: true;
  data: {
    request: AdminCardRequestDetail;
    email?: ActionEmailResult;
  };
};

type ActionApiErrorResponse = {
  success: false;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
};

type ActionApiResponse =
  | ActionApiSuccessResponse
  | ActionApiErrorResponse;

const BASE_ACTION_BUTTON_CLASS =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

async function parseApiResponse(
  response: Response,
): Promise<ActionApiResponse | null> {
  const contentType =
    response.headers.get(
      "content-type",
    );

  if (
    !contentType
      ?.toLowerCase()
      .includes("application/json")
  ) {
    return null;
  }

  try {
    return (await response.json()) as
      ActionApiResponse;
  } catch {
    return null;
  }
}

function getApiErrorMessage(
  response: Response,
  result: ActionApiResponse | null,
): string {
  if (
    result?.success === false &&
    result.error?.message
  ) {
    return result.error.message;
  }

  switch (response.status) {
    case 400:
      return "The submitted card request action is invalid.";

    case 401:
      return "Your administrator session is no longer valid. Please sign in again.";

    case 403:
      return "You do not have permission to perform this action.";

    case 404:
      return "The physical card request could not be found.";

    case 409:
      return "This action is no longer available for the current card request status.";

    case 413:
      return "The submitted request is too large.";

    case 429:
      return "Too many requests were submitted. Please wait and try again.";

    case 500:
      return "The server could not complete this action.";

    default:
      return "The action could not be completed. Please try again.";
  }
}

function getUnexpectedErrorMessage(
  error: unknown,
): string {
  if (
    error instanceof TypeError &&
    error.message
      .toLowerCase()
      .includes("fetch")
  ) {
    return "Unable to reach the server. Please check your connection and try again.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "The action could not be completed.";
}

export default function AdminCardRequestActions({
  request,
  onUpdated,
}: AdminCardRequestActionsProps) {
  const [dialog, setDialog] =
    useState<DialogName>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const openDialog = useCallback(
    (
      dialogName: Exclude<
        DialogName,
        null
      >,
    ) => {
      if (loading) {
        return;
      }

      setError(null);
      setDialog(dialogName);
    },
    [loading],
  );

  const closeDialog =
    useCallback(() => {
      if (loading) {
        return;
      }

      setDialog(null);
      setError(null);
    }, [loading]);

  const submitAction = useCallback(
    async (
      payload: AdminCardRequestActionInput,
    ): Promise<void> => {
      if (loading) {
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const encodedRequestId =
          encodeURIComponent(
            request.id,
          );

        const response = await fetch(
          `/api/admin/cards/${encodedRequestId}/action`,
          {
            method: "POST",
            credentials: "include",
            cache: "no-store",
            headers: {
              Accept:
                "application/json",
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              payload,
            ),
          },
        );

        const result =
          await parseApiResponse(
            response,
          );

        if (!response.ok) {
          throw new Error(
            getApiErrorMessage(
              response,
              result,
            ),
          );
        }

        if (
          !result ||
          result.success !== true ||
          !result.data ||
          !result.data.request
        ) {
          throw new Error(
            "The server returned an invalid card request response.",
          );
        }

        onUpdated(
          result.data.request,
        );

        setDialog(null);
        setError(null);
      } catch (caughtError: unknown) {
        const message =
          getUnexpectedErrorMessage(
            caughtError,
          );

        setError(message);

        if (
          process.env.NODE_ENV ===
          "development"
        ) {
          console.warn(
            "[ADMIN_CARD_REQUEST_ACTION_CLIENT_WARNING]",
            {
              requestId:
                request.id,
              action:
                payload.action,
              message,
            },
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [
      loading,
      onUpdated,
      request.id,
    ],
  );

  return (
    <section
      aria-labelledby="card-request-actions-title"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
          <Send
            aria-hidden="true"
            className="size-5"
          />
        </div>

        <div>
          <h2
            id="card-request-actions-title"
            className="font-semibold text-slate-950"
          >
            Administrative actions
          </h2>

          <p className="text-xs leading-5 text-slate-500">
            Every action is recorded and
            the customer is notified.
          </p>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-700"
        >
          {error}
        </div>
      ) : null}

      {loading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700"
        >
          <LoaderCircle
            aria-hidden="true"
            className="size-4 animate-spin"
          />

          Processing the action...
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3">
        {request.status ===
        "PENDING" ? (
          <>
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                openDialog(
                  "approve",
                )
              }
              className={`${BASE_ACTION_BUTTON_CLASS} bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500`}
            >
              <CheckCircle2
                aria-hidden="true"
                className="size-4"
              />

              Approve
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                openDialog(
                  "information",
                )
              }
              className={`${BASE_ACTION_BUTTON_CLASS} bg-violet-600 hover:bg-violet-700 focus-visible:ring-violet-500`}
            >
              <CircleHelp
                aria-hidden="true"
                className="size-4"
              />

              Request information
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                openDialog(
                  "reject",
                )
              }
              className={`${BASE_ACTION_BUTTON_CLASS} bg-red-600 hover:bg-red-700 focus-visible:ring-red-500`}
            >
              <XCircle
                aria-hidden="true"
                className="size-4"
              />

              Reject
            </button>
          </>
        ) : null}

        {request.status ===
        "APPROVED" ? (
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              void submitAction({
                action:
                  "START_PRODUCTION",
              })
            }
            className={`${BASE_ACTION_BUTTON_CLASS} bg-violet-600 hover:bg-violet-700 focus-visible:ring-violet-500`}
          >
            {loading ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
            ) : (
              <PackageCheck
                aria-hidden="true"
                className="size-4"
              />
            )}

            Start production
          </button>
        ) : null}

        {request.status ===
          "IN_PRODUCTION" &&
        request.qualityCheckStatus ===
          "PASSED" ? (
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              openDialog(
                "shipping",
              )
            }
            className={`${BASE_ACTION_BUTTON_CLASS} bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-500`}
          >
            <Send
              aria-hidden="true"
              className="size-4"
            />

            Mark shipped
          </button>
        ) : null}

        {request.status ===
        "SHIPPED" ? (
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              void submitAction({
                action:
                  "MARK_DELIVERED",
              })
            }
            className={`${BASE_ACTION_BUTTON_CLASS} bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500`}
          >
            {loading ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
            ) : (
              <CheckCircle2
                aria-hidden="true"
                className="size-4"
              />
            )}

            Mark delivered
          </button>
        ) : null}
      </div>

      <ApproveCardRequestDialog
        open={dialog === "approve"}
        loading={loading}
        onClose={closeDialog}
        onConfirm={(note) =>
          void submitAction({
            action: "APPROVE",
            note,
          })
        }
      />

      <RejectCardRequestDialog
        open={dialog === "reject"}
        loading={loading}
        onClose={closeDialog}
        onConfirm={(reason) =>
          void submitAction({
            action: "REJECT",
            reason,
          })
        }
      />

      <RequestCardInformationDialog
        open={
          dialog ===
          "information"
        }
        loading={loading}
        onClose={closeDialog}
        onConfirm={(message) =>
          void submitAction({
            action:
              "REQUEST_INFORMATION",
            message,
          })
        }
      />

      <UpdateCardShippingDialog
        open={
          dialog === "shipping"
        }
        loading={loading}
        onClose={closeDialog}
        onConfirm={(shippingPayload) =>
          void submitAction({
            action:
              "MARK_SHIPPED",
            ...shippingPayload,
          })
        }
      />
    </section>
  );
}