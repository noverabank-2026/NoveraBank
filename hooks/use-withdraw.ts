"use client";

import type {
  WithdrawalMethodType,
} from "@prisma/client";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  useWithdrawDestinations,
} from "@/hooks/withdraw/use-withdraw-destinations";
import {
  useWithdrawMethods,
} from "@/hooks/use-withdraw-methods";
import {
  useWithdrawQuote,
} from "@/hooks/use-withdraw-quote";
import type {
  WithdrawalDestinationView,
} from "@/lib/withdraw/destinations/types";
import type {
  ConfirmWithdrawResult,
  WithdrawAccount,
  WithdrawMethod,
  WithdrawQuoteResult,
} from "@/lib/withdraw/types";

type ConfirmWithdrawalResponse = {
  success?: boolean;
  withdrawal?: ConfirmWithdrawResult;
  message?: string;
  code?: string;
  fieldErrors?: Record<
    string,
    string[] | undefined
  >;
};

export type UseWithdrawOptions = {
  account: WithdrawAccount | null;
  initialAmount?: string;
  countryCode?: string | null;
  enabled?: boolean;
};

export type RequestWithdrawQuoteInput = {
  destinationId?: string | null;
  destinationDetails?: Record<
    string,
    unknown
  > | null;
};

export type ConfirmWithdrawRequestInput = {
  termsAccepted: boolean;
  termsVersion?: string;
  destinationId?: string | null;
  destinationDetails?: Record<
    string,
    unknown
  > | null;
};

export type UseWithdrawResult = {
  account: WithdrawAccount | null;

  amount: string;
  numericAmount: number;
  setAmount: (amount: string) => void;

  methods: WithdrawMethod[];
  methodsLoading: boolean;
  methodsRefreshing: boolean;
  methodsError: string | null;
  selectedMethod: WithdrawMethod | null;
  selectedMethodId: string | null;
  selectedMethodType:
    | WithdrawalMethodType
    | null;
  selectMethod: (methodId: string) => void;
  refreshMethods: () => Promise<void>;

  destinations: WithdrawalDestinationView[];
  destinationsLoading: boolean;
  destinationsRefreshing: boolean;
  destinationsError: string | null;
  selectedDestination:
    | WithdrawalDestinationView
    | null;
  selectedDestinationId: string | null;
  selectDestination: (
    destinationId: string,
  ) => void;
  clearDestination: () => void;
  refreshDestinations: () => Promise<void>;

  quote: WithdrawQuoteResult | null;
  quoteLoading: boolean;
  quoteError: string | null;
  quoteErrorCode: string | null;
  quoteFieldErrors: Record<
    string,
    string[] | undefined
  >;
  requestQuote: (
    input?: RequestWithdrawQuoteInput,
  ) => Promise<WithdrawQuoteResult | null>;
  clearQuote: () => void;

  confirming: boolean;
  confirmationError: string | null;
  confirmationErrorCode: string | null;
  confirmationFieldErrors: Record<
    string,
    string[] | undefined
  >;
  confirmedWithdrawal:
    | ConfirmWithdrawResult
    | null;
  confirm: (
    input: ConfirmWithdrawRequestInput,
  ) => Promise<ConfirmWithdrawResult | null>;

  estimatedFee: string;
  estimatedReceiveAmount: string;
  canRequestQuote: boolean;
  canConfirm: boolean;

  reset: () => void;
  clearErrors: () => void;
};

function normalizeAmountInput(
  value: string,
): string {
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
  if (
    !method ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return 0;
  }

  const fixedFee =
    Number(method.fixedFee) || 0;

  const percentageFee =
    Number(method.percentageFee) || 0;

  return Math.max(
    0,
    fixedFee +
      amount * percentageFee,
  );
}

function createIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID ===
      "function"
  ) {
    return crypto.randomUUID();
  }

  return [
    "withdraw",
    Date.now().toString(36),
    Math.random()
      .toString(36)
      .slice(2),
  ].join("-");
}

export function useWithdraw({
  account,
  initialAmount = "",
  countryCode,
  enabled = true,
}: UseWithdrawOptions): UseWithdrawResult {
  const [amount, setAmountState] =
    useState(initialAmount);

  const [
    confirming,
    setConfirming,
  ] = useState(false);

  const [
    confirmationError,
    setConfirmationError,
  ] = useState<string | null>(null);

  const [
    confirmationErrorCode,
    setConfirmationErrorCode,
  ] = useState<string | null>(null);

  const [
    confirmationFieldErrors,
    setConfirmationFieldErrors,
  ] = useState<
    Record<
      string,
      string[] | undefined
    >
  >({});

  const [
    confirmedWithdrawal,
    setConfirmedWithdrawal,
  ] = useState<
    ConfirmWithdrawResult | null
  >(null);

  const mountedRef =
    useRef(true);

  const confirmControllerRef =
    useRef<AbortController | null>(
      null,
    );

  const idempotencyKeyRef =
    useRef<string | null>(null);

  const methodsState =
    useWithdrawMethods({
      accountId: account?.id,
      countryCode:
        countryCode ??
        account?.countryCode,
      currency:
        account?.currency,
      enabled:
        enabled &&
        Boolean(account),
    });

  const selectedMethodType:
    | WithdrawalMethodType
    | null =
    methodsState.selectedMethod?.type ??
    null;

  const destinationsState =
    useWithdrawDestinations({
      methodType:
        selectedMethodType,
      enabled:
        enabled &&
        Boolean(account) &&
        Boolean(selectedMethodType),
      autoSelectDefault: true,
    });

  const quoteState =
    useWithdrawQuote();

  const clearQuote =
    quoteState.clearQuote;

  const clearQuoteError =
    quoteState.clearError;

  const clearDestinationSelection =
    destinationsState.clearSelection;

  const clearDestinationError =
    destinationsState.clearError;

  const selectDestinationState =
    destinationsState.selectDestination;

  const clearMethodsError =
    methodsState.clearError;

  const selectMethodState =
    methodsState.selectMethod;

  const numericAmount =
    Number(amount || 0);

  const estimatedFeeNumber =
    useMemo(
      () =>
        calculateEstimatedFee({
          amount: numericAmount,
          method:
            methodsState.selectedMethod,
        }),
      [
        numericAmount,
        methodsState.selectedMethod,
      ],
    );

  const estimatedFee =
    estimatedFeeNumber.toFixed(2);

  const estimatedReceiveAmount =
    Math.max(
      0,
      numericAmount -
        estimatedFeeNumber,
    ).toFixed(2);

  const clearConfirmationState =
    useCallback((): void => {
      confirmControllerRef.current?.abort();
      confirmControllerRef.current =
        null;

      idempotencyKeyRef.current =
        null;

      setConfirming(false);
      setConfirmationError(null);
      setConfirmationErrorCode(null);
      setConfirmationFieldErrors({});
      setConfirmedWithdrawal(null);
    }, []);

  const clearTransactionalState =
    useCallback((): void => {
      clearQuote();
      clearConfirmationState();
    }, [
      clearConfirmationState,
      clearQuote,
    ]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      confirmControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    setAmountState(initialAmount);
    clearTransactionalState();
    clearDestinationSelection();
  }, [
    account?.id,
    clearDestinationSelection,
    clearTransactionalState,
    initialAmount,
  ]);

  const setAmount = useCallback(
    (nextAmount: string): void => {
      setAmountState(
        normalizeAmountInput(
          nextAmount,
        ),
      );

      clearTransactionalState();
    },
    [clearTransactionalState],
  );

  const selectMethod = useCallback(
    (methodId: string): void => {
      selectMethodState(
        methodId,
      );

      clearDestinationSelection();
      clearTransactionalState();
    },
    [
      clearDestinationSelection,
      clearTransactionalState,
      selectMethodState,
    ],
  );

  const selectDestination =
    useCallback(
      (
        destinationId: string,
      ): void => {
        selectDestinationState(
          destinationId,
        );

        clearTransactionalState();
      },
      [
        clearTransactionalState,
        selectDestinationState,
      ],
    );

  const clearDestination =
    useCallback((): void => {
      clearDestinationSelection();

      clearTransactionalState();
    }, [
      clearDestinationSelection,
      clearTransactionalState,
    ]);

  const canRequestQuote =
    Boolean(account) &&
    Boolean(
      methodsState
        .selectedMethodId,
    ) &&
    Boolean(
      destinationsState
        .selectedDestinationId,
    ) &&
    Number.isFinite(
      numericAmount,
    ) &&
    numericAmount > 0 &&
    numericAmount <=
      Number(
        account?.availableBalance ??
          0,
      ) &&
    !methodsState.loading &&
    !destinationsState.loading;

  const requestQuote =
    useCallback(
      async (
        input: RequestWithdrawQuoteInput = {},
      ): Promise<WithdrawQuoteResult | null> => {
        if (
          !account ||
          !methodsState
            .selectedMethodId ||
          !canRequestQuote
        ) {
          return null;
        }

        const destinationId =
          input.destinationId ??
          destinationsState
            .selectedDestinationId;

        if (!destinationId) {
          return null;
        }

        clearConfirmationState();

        return quoteState.createQuote({
          accountId: account.id,
          methodId:
            methodsState
              .selectedMethodId,
          destinationId,
          amount:
            numericAmount.toFixed(2),
          currency:
            account.currency,
          destinationDetails:
            input.destinationDetails ??
            null,
        });
      },
      [
        account,
        canRequestQuote,
        clearConfirmationState,
        destinationsState
          .selectedDestinationId,
        methodsState
          .selectedMethodId,
        numericAmount,
        quoteState,
      ],
    );

  const canConfirm =
    Boolean(
      quoteState.quote,
    ) &&
    Boolean(
      quoteState.quote
        ?.destination?.id,
    ) &&
    !quoteState.loading &&
    !confirming;

  const confirm = useCallback(
    async ({
      termsAccepted,
      termsVersion,
      destinationId,
      destinationDetails,
    }: ConfirmWithdrawRequestInput): Promise<ConfirmWithdrawResult | null> => {
      const quote =
        quoteState.quote;

      if (!quote) {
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

      const resolvedDestinationId =
        destinationId ??
        quote.destination?.id ??
        destinationsState
          .selectedDestinationId;

      if (!resolvedDestinationId) {
        setConfirmationError(
          "Select a valid withdrawal destination before confirming.",
        );
        return null;
      }

      confirmControllerRef.current?.abort();

      const controller =
        new AbortController();

      confirmControllerRef.current =
        controller;

      if (
        !idempotencyKeyRef.current
      ) {
        idempotencyKeyRef.current =
          createIdempotencyKey();
      }

      try {
        setConfirming(true);
        setConfirmationError(null);
        setConfirmationErrorCode(null);
        setConfirmationFieldErrors({});

        const response = await fetch(
          "/api/withdraw/confirm",
          {
            method: "POST",
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              quoteToken:
                quote.quoteToken,
              idempotencyKey:
                idempotencyKeyRef.current,
              destinationId:
                resolvedDestinationId,
              termsAccepted: true,
              ...(termsVersion
                ? {
                    termsVersion,
                  }
                : {}),
              destinationDetails:
                destinationDetails ??
                null,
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
          if (
            mountedRef.current
          ) {
            setConfirmationFieldErrors(
              payload?.fieldErrors ??
                {},
            );

            setConfirmationErrorCode(
              payload?.code ?? null,
            );
          }

          throw new Error(
            payload?.message ||
              "The withdrawal could not be confirmed.",
          );
        }

        if (
          mountedRef.current &&
          !controller.signal.aborted
        ) {
          setConfirmedWithdrawal(
            payload.withdrawal,
          );
        }

        return payload.withdrawal;
      } catch (
        requestError: unknown
      ) {
        if (
          requestError instanceof
            DOMException &&
          requestError.name ===
            "AbortError"
        ) {
          return null;
        }

        if (mountedRef.current) {
          setConfirmationError(
            requestError instanceof
              Error
              ? requestError.message
              : "The withdrawal could not be confirmed.",
          );
        }

        return null;
      } finally {
        if (
          mountedRef.current &&
          confirmControllerRef.current ===
            controller
        ) {
          confirmControllerRef.current =
            null;

          setConfirming(false);
        }
      }
    },
    [
      destinationsState
        .selectedDestinationId,
      quoteState.quote,
    ],
  );

  const clearErrors =
    useCallback((): void => {
      clearMethodsError();
      clearQuoteError();
      clearDestinationError();

      setConfirmationError(null);
      setConfirmationErrorCode(null);
      setConfirmationFieldErrors({});
    }, [
      clearDestinationError,
      clearMethodsError,
      clearQuoteError,
    ]);

  const reset =
    useCallback((): void => {
      setAmountState(
        initialAmount,
      );

      clearMethodsError();
      clearDestinationSelection();
      clearDestinationError();

      clearQuote();
      clearConfirmationState();
    }, [
      clearConfirmationState,
      clearDestinationError,
      clearDestinationSelection,
      clearMethodsError,
      clearQuote,
      initialAmount,
    ]);

  return {
    account,

    amount,
    numericAmount,
    setAmount,

    methods:
      methodsState.methods,
    methodsLoading:
      methodsState.loading,
    methodsRefreshing:
      methodsState.refreshing,
    methodsError:
      methodsState.error,
    selectedMethod:
      methodsState.selectedMethod,
    selectedMethodId:
      methodsState.selectedMethodId,
    selectedMethodType,
    selectMethod,
    refreshMethods:
      methodsState.refresh,

    destinations:
      destinationsState.destinations,
    destinationsLoading:
      destinationsState.loading,
    destinationsRefreshing:
      destinationsState.refreshing,
    destinationsError:
      destinationsState.error,
    selectedDestination:
      destinationsState
        .selectedDestination,
    selectedDestinationId:
      destinationsState
        .selectedDestinationId,
    selectDestination,
    clearDestination,
    refreshDestinations:
      destinationsState.refresh,

    quote:
      quoteState.quote,
    quoteLoading:
      quoteState.loading,
    quoteError:
      quoteState.error,
    quoteErrorCode:
      quoteState.errorCode,
    quoteFieldErrors:
      quoteState.fieldErrors,
    requestQuote,
    clearQuote:
      quoteState.clearQuote,

    confirming,
    confirmationError,
    confirmationErrorCode,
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