"use client";

import {
  ArrowLeft,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import {
  useMemo,
  useState,
} from "react";
import { useTransferConfirmation } from "@/hooks/transfers/use-transfer-confirmation";
import {
  useSearchParams,
} from "next/navigation";

import TransferReviewCard from "@/components/transfers/transfer-review-card";
import TransferSuccess from "@/components/transfers/transfer-success";
import type {
  TransferConfirmationResult,
  TransferQuotePayload,
  TransferReviewData,
} from "@/lib/transfers/types";
import {
  formatMoney,
} from "@/lib/transfers/formatters";

function decodeQuote(
  token: string,
): TransferQuotePayload | null {
  try {
    const [
      payloadPart,
    ] = token.split(".");

    if (!payloadPart) {
      return null;
    }

    const normalized = payloadPart
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const padded =
      normalized.padEnd(
        Math.ceil(normalized.length / 4) *
          4,
        "=",
      );

    return JSON.parse(
      window.atob(padded),
    ) as TransferQuotePayload;
  } catch {
    return null;
  }
}

export default function TransferReviewPage() {
  const searchParams = useSearchParams();
  const quoteToken =
    searchParams.get("quote") ?? "";

  const [transfer, setTransfer] =
    useState<TransferConfirmationResult | null>(
      null,
    );

  const [confirmationCode, setConfirmationCode] =
    useState("");

  const {
    confirmTransfer,
    isConfirming,
    error: confirmationError,
  } = useTransferConfirmation();

  const quote = useMemo(
    () =>
      quoteToken
        ? decodeQuote(quoteToken)
        : null,
    [quoteToken],
  );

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

  if (!quote || !reviewData) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
        <section className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-6 text-center">
          <h1 className="text-xl font-bold text-slate-950">
            Invalid or expired quote
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Return to the transfer page and create a new quote.
          </p>
          <Link
            href="/transfers"
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-violet-600 px-4 text-sm font-bold text-white"
          >
            Back to Transfer
          </Link>
        </section>
      </main>
    );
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
            <h2 className="text-lg font-bold text-slate-950">
              Confirm transfer
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter your verification code to continue.
            </p>

            <input
              value={confirmationCode}
              onChange={(event) =>
                setConfirmationCode(
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 8),
                )
              }
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Verification code"
              className="mt-5 min-h-14 w-full rounded-2xl border border-slate-200 px-4 text-center text-xl font-bold tracking-[0.3em] text-slate-950 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            />

            {confirmationError ? (
              <p className="mt-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {confirmationError}
              </p>
            ) : null}

            <button
              type="button"
              disabled={
                isConfirming ||
                confirmationCode.length < 4
              }
              onClick={async () => {
                const result =
                  await confirmTransfer({
                    quoteToken,
                    confirmationCode,
                  });

                if (result) {
                  setTransfer(result);
                }
              }}
              className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isConfirming ? (
                <Loader2
                  className="size-5 animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              Confirm Transfer
            </button>
          </section>

          <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-500">
            The server will verify the quote, balance and recipient again.
          </p>
        </div>
      </section>
    </main>
  );
}
