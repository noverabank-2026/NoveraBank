"use client";

import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useSearchParams,
} from "next/navigation";

import TransferReviewCard from "@/components/transfers/transfer-review-card";
import TransferSuccess from "@/components/transfers/transfer-success";
import {
  useTransferConfirmation,
} from "@/hooks/transfers/use-transfer-confirmation";
import {
  formatMoney,
} from "@/lib/transfers/formatters";
import type {
  TransferConfirmationResult,
  TransferQuotePayload,
  TransferReviewData,
} from "@/lib/transfers/types";

const CONFIRMATION_CODE_LENGTH = 6;
const DEFAULT_CODE_TTL_SECONDS = 10 * 60;
const RESEND_COOLDOWN_SECONDS = 60;

type RequestCodeSuccessResponse = {
  success: true;
  code: string;
  message: string;
  delivery?: {
    channel?: string;
    destination?: string;
  };
  quote?: {
    quoteId?: string;
    expiresAt?: string;
    expiresInSeconds?: number;
  };
};

type RequestCodeErrorResponse = {
  success?: false;
  code?: string;
  message?: string;
  fieldErrors?: Record<
    string,
    string[] | undefined
  >;
};

function decodeBase64Url(
  value: string,
): string {
  const normalized = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padded = normalized.padEnd(
    Math.ceil(normalized.length / 4) * 4,
    "=",
  );

  return window.atob(padded);
}

function decodeQuote(
  token: string,
): TransferQuotePayload | null {
  try {
    const [payloadPart, signaturePart, extraPart] =
      token.split(".");

    if (
      !payloadPart ||
      !signaturePart ||
      extraPart
    ) {
      return null;
    }

    const decoded = decodeBase64Url(
      payloadPart,
    );

    const parsed = JSON.parse(
      decoded,
    ) as Partial<TransferQuotePayload>;

    if (
      typeof parsed.quoteId !== "string" ||
      typeof parsed.userId !== "string" ||
      typeof parsed.sourceAccountId !== "string" ||
      typeof parsed.recipientAccountId !== "string" ||
      typeof parsed.amount !== "string" ||
      typeof parsed.fee !== "string" ||
      typeof parsed.totalDebit !== "string" ||
      typeof parsed.currency !== "string" ||
      typeof parsed.expiresAt !== "string"
    ) {
      return null;
    }

    const expiresAt = new Date(
      parsed.expiresAt,
    ).getTime();

    if (
      !Number.isFinite(expiresAt) ||
      expiresAt <= Date.now()
    ) {
      return null;
    }

    return parsed as TransferQuotePayload;
  } catch {
    return null;
  }
}

function getRequestErrorMessage(
  payload: RequestCodeErrorResponse | null,
): string {
  if (payload?.message) {
    return payload.message;
  }

  const firstFieldError = payload?.fieldErrors
    ? Object.values(payload.fieldErrors)
        .flat()
        .find(
          (value): value is string =>
            typeof value === "string" &&
            value.length > 0,
        )
    : undefined;

  return (
    firstFieldError ||
    "The verification code could not be sent. Please try again."
  );
}

function LoadingScreen() {
  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <section className="bg-slate-950 px-5 pb-8 pt-[max(1.25rem,env(safe-area-inset-top))] text-white">
        <div className="h-11 w-36 animate-pulse rounded-xl bg-white/10" />
        <div className="mt-5 h-9 w-52 animate-pulse rounded-xl bg-white/10" />
        <div className="mt-3 h-5 w-72 max-w-full animate-pulse rounded-lg bg-white/10" />
      </section>

      <section className="-mt-4 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <div className="mx-auto max-w-xl space-y-5">
          <div className="h-80 animate-pulse rounded-3xl border border-slate-200 bg-slate-100" />
          <div className="h-64 animate-pulse rounded-3xl border border-slate-200 bg-slate-100" />
        </div>
      </section>
    </main>
  );
}

function InvalidQuoteScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
      <section className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-950">
          Invalid or expired quote
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Return to the transfer page and create a new quote.
        </p>

        <Link
          href="/transfers"
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
        >
          Back to Transfer
        </Link>
      </section>
    </main>
  );
}

export default function TransferReviewPage() {
  const searchParams = useSearchParams();

  const [isHydrated, setIsHydrated] =
    useState(false);

  const [quoteToken, setQuoteToken] =
    useState("");

  const [quote, setQuote] =
    useState<TransferQuotePayload | null>(
      null,
    );

  const [quoteInvalid, setQuoteInvalid] =
    useState(false);

  const [transfer, setTransfer] =
    useState<TransferConfirmationResult | null>(
      null,
    );

  const [confirmationCode, setConfirmationCode] =
    useState("");

  const [isRequestingCode, setIsRequestingCode] =
    useState(false);

  const [requestCodeError, setRequestCodeError] =
    useState<string | null>(null);

  const [requestCodeMessage, setRequestCodeMessage] =
    useState<string | null>(null);

  const [maskedDestination, setMaskedDestination] =
    useState<string | null>(null);

  const [codeExpiresAt, setCodeExpiresAt] =
    useState<number | null>(null);

  const [resendCooldown, setResendCooldown] =
    useState(0);

  const initialCodeRequestRef =
    useRef<string | null>(null);

  const {
    confirmTransfer,
    isConfirming,
    error: confirmationError,
  } = useTransferConfirmation();

  useEffect(() => {
    const token =
      searchParams.get("quote")?.trim() ?? "";

    setQuoteToken(token);

    if (!token) {
      setQuote(null);
      setQuoteInvalid(true);
      setIsHydrated(true);
      return;
    }

    const decodedQuote =
      decodeQuote(token);

    setQuote(decodedQuote);
    setQuoteInvalid(!decodedQuote);
    setIsHydrated(true);
  }, [searchParams]);

  const reviewData =
    useMemo<TransferReviewData | null>(
      () =>
        quote
          ? {
              sourceAccountName:
                "Selected Novera Account",
              recipientName:
                "Verified Novera Recipient",
              recipientIdentifier:
                "Recipient details verified securely",
              formattedAmount:
                formatMoney(
                  quote.amount,
                  quote.currency,
                ),
              formattedFee:
                formatMoney(
                  quote.fee,
                  quote.currency,
                ),
            }
          : null,
      [quote],
    );

  const requestConfirmationCode =
    useCallback(async () => {
      if (
        !quoteToken ||
        !quote ||
        isRequestingCode
      ) {
        return false;
      }

      setIsRequestingCode(true);
      setRequestCodeError(null);
      setRequestCodeMessage(null);

      try {
        const response = await fetch(
          "/api/banking/transfers/request-code",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              quoteToken,
            }),
            cache: "no-store",
          },
        );

        const payload = (await response
          .json()
          .catch(() => null)) as
          | RequestCodeSuccessResponse
          | RequestCodeErrorResponse
          | null;

        if (
          !response.ok ||
          !payload ||
          payload.success !== true
        ) {
          setRequestCodeError(
            getRequestErrorMessage(
              payload as RequestCodeErrorResponse | null,
            ),
          );

          return false;
        }

        setRequestCodeMessage(
          payload.message ||
            "A verification code has been sent to your email.",
        );

        setMaskedDestination(
          payload.delivery?.destination ??
            null,
        );

        const expiresInSeconds =
          payload.quote?.expiresInSeconds ??
          DEFAULT_CODE_TTL_SECONDS;

        setCodeExpiresAt(
          Date.now() +
            expiresInSeconds * 1000,
        );

        setResendCooldown(
          RESEND_COOLDOWN_SECONDS,
        );

        setConfirmationCode("");

        return true;
      } catch (error) {
        console.error(
          "[TRANSFER_REQUEST_CODE_CLIENT_ERROR]",
          error,
        );

        setRequestCodeError(
          error instanceof Error
            ? error.message
            : "The verification code could not be sent. Please try again.",
        );

        return false;
      } finally {
        setIsRequestingCode(false);
      }
    }, [
      isRequestingCode,
      quote,
      quoteToken,
    ]);

  useEffect(() => {
    if (
      !isHydrated ||
      !quote ||
      !quoteToken ||
      initialCodeRequestRef.current ===
        quote.quoteId
    ) {
      return;
    }

    initialCodeRequestRef.current =
      quote.quoteId;

    void requestConfirmationCode();
  }, [
    isHydrated,
    quote,
    quoteToken,
    requestConfirmationCode,
  ]);

  useEffect(() => {
    if (resendCooldown <= 0) {
      return;
    }

    const interval = window.setInterval(
      () => {
        setResendCooldown(
          (current) =>
            current > 0
              ? current - 1
              : 0,
        );
      },
      1000,
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [resendCooldown]);

  const codeExpired =
    codeExpiresAt !== null &&
    codeExpiresAt <= Date.now();

  const canConfirm =
    confirmationCode.length ===
      CONFIRMATION_CODE_LENGTH &&
    !isConfirming &&
    !isRequestingCode &&
    !codeExpired;

  if (!isHydrated) {
    return <LoadingScreen />;
  }

  if (
    quoteInvalid ||
    !quote ||
    !reviewData
  ) {
    return <InvalidQuoteScreen />;
  }

  if (transfer) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-10">
        <div className="mx-auto max-w-lg">
          <TransferSuccess
            transfer={transfer}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <section className="bg-slate-950 px-5 pb-8 pt-[max(1.25rem,env(safe-area-inset-top))] text-white">
        <Link
          href="/transfers"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft
            className="size-4"
            aria-hidden="true"
          />
          Edit transfer
        </Link>

        <h1 className="mt-5 text-3xl font-bold tracking-tight">
          Review Transfer
        </h1>

        <p className="mt-2 text-sm text-white/65">
          Verify every detail before confirming.
        </p>
      </section>

      <section className="-mt-4 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <div className="mx-auto max-w-xl space-y-5">
          <TransferReviewCard
            data={reviewData}
          />

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                <ShieldCheck
                  className="size-5"
                  aria-hidden="true"
                />
              </span>

              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  Confirm transfer
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Enter the 6-digit verification code sent to your email.
                </p>
              </div>
            </div>

            {isRequestingCode ? (
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-violet-50 px-4 py-3 text-sm font-medium text-violet-700">
                <Loader2
                  className="size-5 animate-spin"
                  aria-hidden="true"
                />
                Sending your verification code…
              </div>
            ) : null}

            {requestCodeMessage &&
            !requestCodeError ? (
              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                <CheckCircle2
                  className="mt-0.5 size-5 shrink-0"
                  aria-hidden="true"
                />

                <div>
                  <p className="font-semibold">
                    {requestCodeMessage}
                  </p>

                  {maskedDestination ? (
                    <p className="mt-1 text-xs text-emerald-700">
                      Sent to {maskedDestination}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {requestCodeError ? (
              <div
                role="alert"
                className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
              >
                {requestCodeError}
              </div>
            ) : null}

            <label
              htmlFor="transfer-confirmation-code"
              className="sr-only"
            >
              Verification code
            </label>

            <input
              id="transfer-confirmation-code"
              value={confirmationCode}
              onChange={(event) => {
                setConfirmationCode(
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(
                      0,
                      CONFIRMATION_CODE_LENGTH,
                    ),
                );
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              enterKeyHint="done"
              maxLength={
                CONFIRMATION_CODE_LENGTH
              }
              placeholder="• • • • • •"
              aria-invalid={
                Boolean(confirmationError)
              }
              className="mt-5 min-h-14 w-full rounded-2xl border border-slate-200 px-4 text-center text-xl font-bold tracking-[0.45em] text-slate-950 outline-none transition placeholder:text-slate-300 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            />

            {confirmationError ? (
              <p
                role="alert"
                className="mt-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
              >
                {confirmationError}
              </p>
            ) : null}

            {codeExpired ? (
              <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                The verification code has expired. Request a new code.
              </p>
            ) : null}

            <button
              type="button"
              disabled={!canConfirm}
              onClick={async () => {
                if (!canConfirm) {
                  return;
                }

                const result =
                  await confirmTransfer({
                    quoteToken,
                    confirmationCode,
                  });

                if (result) {
                  setTransfer(result);
                }
              }}
              className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-base font-bold text-white shadow-sm transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isConfirming ? (
                <Loader2
                  className="size-5 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <ShieldCheck
                  className="size-5"
                  aria-hidden="true"
                />
              )}

              {isConfirming
                ? "Confirming transfer…"
                : "Confirm Transfer"}
            </button>

            <button
              type="button"
              disabled={
                isRequestingCode ||
                resendCooldown > 0
              }
              onClick={() => {
                void requestConfirmationCode();
              }}
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              {isRequestingCode ? (
                <Loader2
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : resendCooldown > 0 ? (
                <Mail
                  className="size-4"
                  aria-hidden="true"
                />
              ) : (
                <RefreshCw
                  className="size-4"
                  aria-hidden="true"
                />
              )}

              {resendCooldown > 0
                ? `Resend code in ${resendCooldown}s`
                : "Resend verification code"}
            </button>
          </section>

          <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-500">
            <ShieldCheck
              className="size-4"
              aria-hidden="true"
            />
            The server will verify the quote, balance and recipient again.
          </p>
        </div>
      </section>
    </main>
  );
}