"use client";

import { useCallback, useRef, useState } from "react";

import type {
  WithdrawQuoteResult,
} from "@/lib/withdraw/types";

export type CreateWithdrawQuoteInput = {
  accountId: string;
  methodId: string;
  amount: string;
  currency: string;
  destinationDetails?: Record<string, unknown> | null;
};

type QuoteApiResponse = {
  success?: boolean;
  quote?: WithdrawQuoteResult;
  message?: string;
  code?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type UseWithdrawQuoteResult = {
  quote: WithdrawQuoteResult | null;
  loading: boolean;
  error: string | null;
  fieldErrors: Record<string, string[] | undefined>;
  createQuote: (
    input: CreateWithdrawQuoteInput,
  ) => Promise<WithdrawQuoteResult | null>;
  clearQuote: () => void;
  clearError: () => void;
};

export function useWithdrawQuote(): UseWithdrawQuoteResult {
  const [quote, setQuote] =
    useState<WithdrawQuoteResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] =
    useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  const requestControllerRef =
    useRef<AbortController | null>(null);

  const createQuote = useCallback(
    async (
      input: CreateWithdrawQuoteInput,
    ): Promise<WithdrawQuoteResult | null> => {
      requestControllerRef.current?.abort();

      const controller = new AbortController();
      requestControllerRef.current = controller;

      try {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        const response = await fetch(
          "/api/withdraw/quote",
          {
            method: "POST",
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              accountId: input.accountId,
              methodId: input.methodId,
              amount: input.amount,
              currency: input.currency,
              destinationDetails:
                input.destinationDetails ?? null,
            }),
          },
        );

        const payload = (await response
          .json()
          .catch(() => null)) as QuoteApiResponse | null;

        if (!response.ok || !payload?.success || !payload.quote) {
          if (payload?.fieldErrors) {
            setFieldErrors(payload.fieldErrors);
          }

          throw new Error(
            payload?.message ||
              "The withdrawal quote could not be created.",
          );
        }

        setQuote(payload.quote);
        return payload.quote;
      } catch (requestError) {
        if (
          requestError instanceof DOMException &&
          requestError.name === "AbortError"
        ) {
          return null;
        }

        setQuote(null);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The withdrawal quote could not be created.",
        );

        return null;
      } finally {
        if (
          requestControllerRef.current === controller
        ) {
          setLoading(false);
        }
      }
    },
    [],
  );

  const clearQuote = useCallback((): void => {
    requestControllerRef.current?.abort();
    setQuote(null);
    setError(null);
    setFieldErrors({});
    setLoading(false);
  }, []);

  return {
    quote,
    loading,
    error,
    fieldErrors,
    createQuote,
    clearQuote,
    clearError: () => {
      setError(null);
      setFieldErrors({});
    },
  };
}
