"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import CancelButton from "@/components/withdraw/cancel-button";
import ConfirmWithdrawButton from "@/components/withdraw/confirm-withdraw-button";
import ImportantInformation from "@/components/withdraw/important-information";
import ProcessingTime from "@/components/withdraw/processing-time";
import ReviewAccountCard from "@/components/withdraw/review-account-card";
import TermsCheckbox from "@/components/withdraw/terms-checkbox";
import WithdrawHeader from "@/components/withdraw/withdraw-header";
import WithdrawalDetails from "@/components/withdraw/withdrawal-details";
import WithdrawalSummary from "@/components/withdraw/withdrawal-summary";
import type {
  ConfirmWithdrawalResponse,
  WithdrawalQuoteView,
} from "@/types/withdraw";
import type { WithdrawalMethodView } from "@/types/withdrawal-method";

const DRAFT_STORAGE_KEY = "novera_withdraw_quote";

function normalizeMethod(
  method: WithdrawalQuoteView["method"],
): WithdrawalMethodView {
  return method;
}

export default function WithdrawReviewPage() {
  const router = useRouter();

  const [quote, setQuote] = useState<WithdrawalQuoteView | null>(
    null,
  );
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem(DRAFT_STORAGE_KEY);

    if (!stored) {
      router.replace("/withdraw");
      return;
    }

    try {
      const parsed = JSON.parse(stored) as WithdrawalQuoteView;

      if (
        !parsed.quoteToken ||
        !parsed.account ||
        !parsed.method ||
        !parsed.calculation
      ) {
        throw new Error("Incomplete withdrawal quote.");
      }

      if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
        router.replace("/withdraw");
        return;
      }

      setQuote(parsed);
    } catch {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      router.replace("/withdraw");
    }
  }, [router]);

  async function handleConfirm(): Promise<void> {
    if (!quote) {
      return;
    }

    if (!termsAccepted) {
      setError(
        "Confirm that you agree to the terms and conditions.",
      );
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const response = await fetch("/api/withdraw/confirm", {
        method: "POST",
        cache: "no-store",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quoteToken: quote.quoteToken,
          idempotencyKey: crypto.randomUUID(),
          termsAccepted: true,
          termsVersion: "1.0",
          destinationDetails: null,
        }),
      });

      const payload = (await response
        .json()
        .catch(() => null)) as ConfirmWithdrawalResponse | null;

      if (
        !response.ok ||
        !payload ||
        payload.success !== true
      ) {
        throw new Error(
          payload && "message" in payload
            ? payload.message
            : "The withdrawal could not be confirmed.",
        );
      }

      sessionStorage.removeItem(DRAFT_STORAGE_KEY);

      router.replace(
        `/withdraw/success?reference=${encodeURIComponent(
          payload.withdrawal.reference,
        )}`,
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The withdrawal could not be confirmed.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!quote) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-[430px] bg-white px-5 pb-28 pt-5">
        <div className="mx-auto h-8 w-52 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-7 h-56 animate-pulse rounded-[24px] bg-violet-100" />
      </main>
    );
  }

  const method = normalizeMethod(quote.method);

  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-white pb-28 text-slate-950">
      <section className="space-y-7 px-5 pb-8 pt-5">
        <WithdrawHeader
          title="Review & Confirm"
          backHref="/withdraw"
        />

        <ReviewAccountCard account={quote.account} />

        <WithdrawalSummary
          calculation={quote.calculation}
          methodName={method.name}
        />

        <ProcessingTime
          description={
            method.processing.processingTimeDescription
          }
        />

        <WithdrawalDetails
          method={method}
          destinationLabel="Destination details confirmed at processing"
          onEdit={() => router.push("/withdraw")}
        />

        <ImportantInformation
          minimum={method.limits.minimumAmount}
          maximum={
            method.limits.maximumAmount ??
            quote.limits.perTransaction
          }
          dailyLimit={quote.limits.daily}
          currency={quote.account.currency}
        />

        <TermsCheckbox
          checked={termsAccepted}
          onChange={(checked) => {
            setTermsAccepted(checked);
            setError(null);
          }}
        />

        {error ? (
          <p
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </p>
        ) : null}

        <div className="space-y-3">
          <ConfirmWithdrawButton
            loading={submitting}
            disabled={!termsAccepted}
            onClick={() => void handleConfirm()}
          />
          <CancelButton />
        </div>
      </section>
    </main>
  );
}
