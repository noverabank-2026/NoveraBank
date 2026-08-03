"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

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
  WithdrawMethod,
  WithdrawQuoteResult,
} from "@/lib/withdraw/types";
import type {
  ConfirmWithdrawalResponse,
} from "@/types/withdraw";
import type {
  WithdrawalMethodView,
} from "@/types/withdrawal-method";

const DRAFT_STORAGE_KEY =
  "novera_withdraw_quote";

const IDEMPOTENCY_STORAGE_KEY =
  "novera_withdraw_idempotency_key";

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isValidStoredQuote(
  value: unknown,
): value is WithdrawQuoteResult {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.quoteToken === "string" &&
    value.quoteToken.length >= 16 &&
    typeof value.expiresAt === "string" &&
    isRecord(value.account) &&
    isRecord(value.method) &&
    isRecord(value.calculation) &&
    isRecord(value.limits) &&
    isRecord(value.eligibility)
  );
}

function mapMethod(
  method: WithdrawMethod,
): WithdrawalMethodView {
  const percentage =
    Number(method.percentageFee) || 0;

  const fixed =
    Number(method.fixedFee) || 0;

  const feeLabel =
    fixed === 0 && percentage === 0
      ? "Free"
      : fixed > 0 && percentage > 0
        ? `${fixed.toFixed(2)} ${
            method.currency ?? ""
          } + ${(percentage * 100).toFixed(1)}%`
        : fixed > 0
          ? `${fixed.toFixed(2)} ${
              method.currency ?? ""
            }`
          : `${(percentage * 100).toFixed(1)}% Fee`;

  return {
    id: method.id,
    publicId: method.publicId,
    code: method.code,
    name: method.name,
    description:
      method.processingTimeDescription,
    provider: method.provider,
    type: method.type,
    availability: method.enabled
      ? "AVAILABLE"
      : "UNAVAILABLE",
    enabled: method.enabled,
    country: method.country,
    currency: method.currency,
    priority: method.priority,
    fee: {
      fixedFee: method.fixedFee,
      percentageFee:
        method.percentageFee,
      feeLabel,
    },
    processing: {
      processingTimeMinutes:
        method.processingTimeMinutes,
      processingTimeDescription:
        method.processingTimeDescription,
      supportsInstantWithdrawal:
        method.supportsInstantWithdrawal,
    },
    limits: {
      minimumAmount:
        method.minimumAmount,
      maximumAmount:
        method.maximumAmount,
      currency:
        method.currency,
    },
    destinationFields: [],
  };
}

function getDestinationLabel(
  quote: WithdrawQuoteResult,
): string {
  const destination = quote.destination;

  if (!destination) {
    return "No withdrawal destination selected";
  }

  const name =
    destination.nickname ||
    destination.bankName ||
    destination.walletProvider ||
    destination.cardBrand ||
    "Withdrawal destination";

  const identifier =
    destination.maskedIban ||
    (destination.cardLast4
      ? `•••• •••• •••• ${destination.cardLast4}`
      : destination.maskedWalletIdentifier) ||
    destination.accountHolderName;

  return `${name} · ${identifier}`;
}

function getOrCreateIdempotencyKey(): string {
  const existing =
    sessionStorage.getItem(
      IDEMPOTENCY_STORAGE_KEY,
    );

  if (existing) {
    return existing;
  }

  const created = crypto.randomUUID();

  sessionStorage.setItem(
    IDEMPOTENCY_STORAGE_KEY,
    created,
  );

  return created;
}

export default function WithdrawReviewPage() {
  const router = useRouter();

  const [quote, setQuote] =
    useState<WithdrawQuoteResult | null>(
      null,
    );

  const [
    termsAccepted,
    setTermsAccepted,
  ] = useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const stored =
      sessionStorage.getItem(
        DRAFT_STORAGE_KEY,
      );

    if (!stored) {
      router.replace("/withdraw");
      return;
    }

    try {
      const parsed: unknown =
        JSON.parse(stored);

      if (!isValidStoredQuote(parsed)) {
        throw new Error(
          "Incomplete withdrawal quote.",
        );
      }

      const expiresAt =
        new Date(
          parsed.expiresAt,
        ).getTime();

      if (
        !Number.isFinite(expiresAt) ||
        expiresAt <= Date.now()
      ) {
        sessionStorage.removeItem(
          DRAFT_STORAGE_KEY,
        );

        sessionStorage.removeItem(
          IDEMPOTENCY_STORAGE_KEY,
        );

        router.replace("/withdraw");
        return;
      }

      setQuote(parsed);
    } catch {
      sessionStorage.removeItem(
        DRAFT_STORAGE_KEY,
      );

      sessionStorage.removeItem(
        IDEMPOTENCY_STORAGE_KEY,
      );

      router.replace("/withdraw");
    }

    return () => {
      mountedRef.current = false;
    };
  }, [router]);

  const method = useMemo(
    () =>
      quote
        ? mapMethod(quote.method)
        : null,
    [quote],
  );

  const destinationLabel =
    useMemo(
      () =>
        quote
          ? getDestinationLabel(quote)
          : "",
      [quote],
    );

  const handleConfirm =
    useCallback(async (): Promise<void> => {
      if (!quote || submitting) {
        return;
      }

      if (!termsAccepted) {
        setError(
          "Confirm that you agree to the terms and conditions.",
        );
        return;
      }

      if (!quote.destination?.id) {
        setError(
          "A valid withdrawal destination is required.",
        );
        return;
      }

      try {
        setSubmitting(true);
        setError(null);

        const response = await fetch(
          "/api/withdraw/confirm",
          {
            method: "POST",
            cache: "no-store",
            credentials: "include",
            headers: {
              Accept: "application/json",
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              quoteToken:
                quote.quoteToken,
              idempotencyKey:
                getOrCreateIdempotencyKey(),
              destinationId:
                quote.destination.id,
              termsAccepted: true,
              termsVersion: "1.0",
              destinationDetails: null,
            }),
          },
        );

        const payload = (await response
          .json()
          .catch(() => null)) as
          | ConfirmWithdrawalResponse
          | null;

        if (
          !response.ok ||
          !payload ||
          payload.success !== true
        ) {
          throw new Error(
            payload &&
              "message" in payload &&
              typeof payload.message ===
                "string"
              ? payload.message
              : "The withdrawal could not be confirmed.",
          );
        }

        sessionStorage.removeItem(
          DRAFT_STORAGE_KEY,
        );

        sessionStorage.removeItem(
          IDEMPOTENCY_STORAGE_KEY,
        );

        router.replace(
          `/withdraw/success?reference=${encodeURIComponent(
            payload.withdrawal.reference,
          )}`,
        );
      } catch (requestError: unknown) {
        if (!mountedRef.current) {
          return;
        }

        setError(
          requestError instanceof Error
            ? requestError.message
            : "The withdrawal could not be confirmed.",
        );
      } finally {
        if (mountedRef.current) {
          setSubmitting(false);
        }
      }
    }, [
      quote,
      router,
      submitting,
      termsAccepted,
    ]);

  if (!quote || !method) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-[430px] bg-white px-5 pb-28 pt-5">
        <div className="mx-auto h-8 w-52 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-7 h-56 animate-pulse rounded-[24px] bg-violet-100" />
        <div className="mt-5 h-40 animate-pulse rounded-[24px] bg-slate-100" />
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-white pb-28 text-slate-950">
      <section className="space-y-7 px-5 pb-8 pt-5">
        <WithdrawHeader
          title="Review & Confirm"
          backHref="/withdraw"
        />

        <ReviewAccountCard
          account={quote.account}
        />

        <WithdrawalSummary
          calculation={
            quote.calculation
          }
          methodName={method.name}
        />

        <ProcessingTime
          description={
            method.processing
              .processingTimeDescription
          }
        />

        <WithdrawalDetails
          method={method}
          destinationLabel={
            destinationLabel
          }
          onEdit={() =>
            router.push("/withdraw")
          }
        />

        <ImportantInformation
          minimum={
            method.limits
              .minimumAmount
          }
          maximum={
            method.limits
              .maximumAmount ??
            quote.limits
              .perTransaction
          }
          dailyLimit={
            quote.limits.daily
          }
          currency={
            quote.account.currency
          }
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
            disabled={
              !termsAccepted ||
              !quote.destination?.id
            }
            onClick={() =>
              void handleConfirm()
            }
          />

          <CancelButton />
        </div>
      </section>
    </main>
  );
}