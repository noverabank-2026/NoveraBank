"use client";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

import type {
  ConfirmWithdrawResult,
  WithdrawAccount,
  WithdrawMethod,
  WithdrawQuoteResult,
} from "@/lib/withdraw/types";
import {
  useWithdrawMethods,
} from "@/hooks/use-withdraw-methods";
import {
  useWithdrawQuote,
} from "@/hooks/use-withdraw-quote";

type ConfirmWithdrawalResponse = {
  success?: boolean;
  withdrawal?: ConfirmWithdrawResult;
  message?: string;
  code?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type UseWithdrawOptions = {
  account: WithdrawAccount | null;
  initialAmount?: string;
  countryCode?: string | null;
  enabled?: boolean;
};

export type UseWithdrawResult = {
  account: WithdrawAccount | null;
  amount: string;
  numericAmount: number;
  setAmount: (amount: string) => void;

  methods: WithdrawMethod[];
  methodsLoading: boolean;
  methodsError: string | null;
  selectedMethod: WithdrawMethod | null;
  selectedMethodId: string | null;
  selectMethod: (methodId: string) => void;
  refreshMethods: () => Promise<void>;

  quote: WithdrawQuoteResult | null;
  quoteLoading: boolean;
  quoteError: string | null;
  quoteFieldErrors: Record<
    string,
    string[] | undefined
  >;
  requestQuote: (
    destinationDetails?: Record<string, unknown> | null,
  ) => Promise<WithdrawQuoteResult | null>;
  clearQuote: () => void;

  confirming: boolean;
  confirmationError: string | null;
  confirmationFieldErrors: Record<
    string,
    string[] | undefined
  >;
  confirmedWithdrawal: ConfirmWithdrawResult | null;
  confirm: (input: {
    termsAccepted: boolean;
    termsVersion?: string;
    destinationDetails?: Record<string, unknown> | null;
  }) => Promise<ConfirmWithdrawResult | null>;

  estimatedFee: string;
  estimatedReceiveAmount: string;
  canRequestQuote: boolean;
  canConfirm: boolean;
  reset: () => void;
  clearErrors: () => void;
};

function normalizeAmountInput(value: string): string {
  const cleaned = value
    .replace(",", ".")
    .replace(/[^\d.]/g, "");

  const [integerPart = "", ...decimalParts] =
    cleaned.split(".");

  const decimalPart = decimalParts
    .join("")
    .slice(0, 2);

  if (cleaned.includes(".")) {
    return `${integerPart}.${decimalPart}`;
  }

  return integerPart;
}

function calculateEstimatedFee({
  amount,
  method,
}: {
  amount: number;
  method: WithdrawMethod | null;
}): number {
  if (!method || !Number.isFinite(amount)) {
    return 0;
  }

  const fixedFee = Number(method.fixedFee) || 0;
  const percentageFee =
    Number(method.percentageFee) || 0;

  return Math.max(
    0,
    fixedFee + amount * percentageFee,
  );
}

export function useWithdraw({
  account,
  initialAmount = "",
  countryCode,
  enabled = true,
}: UseWithdrawOptions): UseWithdrawResult {
  const [amount, setAmountState] =
    useState(initialAmount);
  const [confirming, setConfirming] =
    useState(false);
  const [confirmationError, setConfirmationError] =
    useState<string | null>(null);
  const [
    confirmationFieldErrors,
    setConfirmationFieldErrors,
  ] = useState<
    Record<string, string[] | undefined>
  >({});
  const [
    confirmedWithdrawal,
    setConfirmedWithdrawal,
  ] = useState<ConfirmWithdrawResult | null>(null);

  const methodsState = useWithdrawMethods({
    accountId: account?.id,
    countryCode:
      countryCode ?? account?.countryCode,
    currency: account?.currency,
    enabled: enabled && Boolean(account),
  });

  const quoteState = useWithdrawQuote();

  const numericAmount = Number(amount || 0);

  const estimatedFeeNumber = useMemo(
    () =>
      calculateEstimatedFee({
        amount: numericAmount,
        method: methodsState.selectedMethod,
      }),
    [
      numericAmount,
      methodsState.selectedMethod,
    ],
  );

  const estimatedFee =
    estimatedFeeNumber.toFixed(2);

  const estimatedReceiveAmount = Math.max(
    0,
    numericAmount - estimatedFeeNumber,
  ).toFixed(2);

  const setAmount = useCallback(
    (nextAmount: string): void => {
      setAmountState(
        normalizeAmountInput(nextAmount),
      );
      quoteState.clearQuote();
      setConfirmedWithdrawal(null);
      setConfirmationError(null);
      setConfirmationFieldErrors({});
    },
    [quoteState],
  );

  const selectMethod = useCallback(
    (methodId: string): void => {
      methodsState.selectMethod(methodId);
      quoteState.clearQuote();
      setConfirmedWithdrawal(null);
      setConfirmationError(null);
      setConfirmationFieldErrors({});
    },
    [methodsState, quoteState],
  );

  const canRequestQuote =
    Boolean(account) &&
    Boolean(methodsState.selectedMethodId) &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    numericAmount <=
      Number(account?.availableBalance ?? 0);

  const requestQuote = useCallback(
    async (
      destinationDetails?: Record<string, unknown> | null,
    ): Promise<WithdrawQuoteResult | null> => {
      if (
        !account ||
        !methodsState.selectedMethodId ||
        !canRequestQuote
      ) {
        return null;
      }

      setConfirmationError(null);
      setConfirmationFieldErrors({});
      setConfirmedWithdrawal(null);

      return quoteState.createQuote({
        accountId: account.id,
        methodId:
          methodsState.selectedMethodId,
        amount: numericAmount.toFixed(2),
        currency: account.currency,
        destinationDetails:
          destinationDetails ?? null,
      });
    },
    [
      account,
      canRequestQuote,
      methodsState.selectedMethodId,
      numericAmount,
      quoteState,
    ],
  );

  const canConfirm =
    Boolean(quoteState.quote) &&
    !quoteState.loading &&
    !confirming;

  const confirm = useCallback(
    async ({
      termsAccepted,
      termsVersion,
      destinationDetails,
    }: {
      termsAccepted: boolean;
      termsVersion?: string;
      destinationDetails?: Record<string, unknown> | null;
    }): Promise<ConfirmWithdrawResult | null> => {
      if (!quoteState.quote) {
        setConfirmationError(
          "Create a valid withdrawal quote before confirming.",
        );
        return null;
      }

      if (!termsAccepted) {
        setConfirmationError(
          "You must accept the withdrawal terms.",
        );
        return null;
      }

      try {
        setConfirming(true);
        setConfirmationError(null);
        setConfirmationFieldErrors({});

        const response = await fetch(
          "/api/withdraw/confirm",
          {
            method: "POST",
            credentials: "include",
            cache: "no-store",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              quoteToken:
                quoteState.quote.quoteToken,
              idempotencyKey:
                crypto.randomUUID(),
              termsAccepted: true,
              ...(termsVersion
                ? { termsVersion }
                : {}),
              destinationDetails:
                destinationDetails ?? null,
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
          !payload?.success ||
          !payload.withdrawal
        ) {
          if (payload?.fieldErrors) {
            setConfirmationFieldErrors(
              payload.fieldErrors,
            );
          }

          throw new Error(
            payload?.message ||
              "The withdrawal could not be confirmed.",
          );
        }

        setConfirmedWithdrawal(
          payload.withdrawal,
        );

        return payload.withdrawal;
      } catch (requestError) {
        setConfirmationError(
          requestError instanceof Error
            ? requestError.message
            : "The withdrawal could not be confirmed.",
        );

        return null;
      } finally {
        setConfirming(false);
      }
    },
    [quoteState.quote],
  );

  const clearErrors = useCallback((): void => {
    methodsState.clearError();
    quoteState.clearError();
    setConfirmationError(null);
    setConfirmationFieldErrors({});
  }, [methodsState, quoteState]);

  const reset = useCallback((): void => {
    setAmountState(initialAmount);
    quoteState.clearQuote();
    setConfirming(false);
    setConfirmationError(null);
    setConfirmationFieldErrors({});
    setConfirmedWithdrawal(null);
  }, [initialAmount, quoteState]);

  return {
    account,
    amount,
    numericAmount,
    setAmount,

    methods: methodsState.methods,
    methodsLoading: methodsState.loading,
    methodsError: methodsState.error,
    selectedMethod:
      methodsState.selectedMethod,
    selectedMethodId:
      methodsState.selectedMethodId,
    selectMethod,
    refreshMethods:
      methodsState.refresh,

    quote: quoteState.quote,
    quoteLoading: quoteState.loading,
    quoteError: quoteState.error,
    quoteFieldErrors:
      quoteState.fieldErrors,
    requestQuote,
    clearQuote: quoteState.clearQuote,

    confirming,
    confirmationError,
    confirmationFieldErrors,
    confirmedWithdrawal,
    confirm,

    estimatedFee,
    estimatedReceiveAmount,
    canRequestQuote,
    canConfirm,
    reset,
    clearErrors,
  };
}
