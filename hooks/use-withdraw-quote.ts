"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  WithdrawQuoteResult,
} from "@/lib/withdraw/types";

export type CreateWithdrawQuoteInput = {
  accountId: string;
  methodId: string;
  destinationId?: string | null;
  amount: string;
  currency: string;
  destinationDetails?: Record<
    string,
    unknown
  > | null;
};

type QuoteApiResponse = {
  success?: boolean;
  quote?: WithdrawQuoteResult;
  message?: string;
  code?: string;
  fieldErrors?: Record<
    string,
    string[] | undefined
  >;
};

export type UseWithdrawQuoteResult = {
  quote: WithdrawQuoteResult | null;
  loading: boolean;
  error: string | null;
  errorCode: string | null;
  fieldErrors: Record<
    string,
    string[] | undefined
  >;
  createQuote: (
    input: CreateWithdrawQuoteInput,
  ) => Promise<WithdrawQuoteResult | null>;
  clearQuote: () => void;
  clearError: () => void;
};

function isAbortError(
  error: unknown,
): boolean {
  return (
    error instanceof DOMException &&
    error.name === "AbortError"
  );
}

export function useWithdrawQuote(): UseWithdrawQuoteResult {
  const [quote, setQuote] =
    useState<WithdrawQuoteResult | null>(
      null,
    );

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [errorCode, setErrorCode] =
    useState<string | null>(null);

  const [fieldErrors, setFieldErrors] =
    useState<
      Record<
        string,
        string[] | undefined
      >
    >({});

  const requestControllerRef =
    useRef<AbortController | null>(
      null,
    );

  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
      requestControllerRef.current?.abort();
    };
  }, []);

  const createQuote = useCallback(
    async (
      input: CreateWithdrawQuoteInput,
    ): Promise<WithdrawQuoteResult | null> => {
      requestControllerRef.current?.abort();

      const controller =
        new AbortController();

      requestControllerRef.current =
        controller;

      try {
        if (mountedRef.current) {
          setLoading(true);
          setError(null);
          setErrorCode(null);
          setFieldErrors({});
          setQuote(null);
        }

        const response = await fetch(
          "/api/withdraw/quote",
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
              accountId: input.accountId,
              methodId: input.methodId,
              destinationId:
                input.destinationId ?? null,
              amount: input.amount,
              currency:
                input.currency
                  .trim()
                  .toUpperCase(),
              destinationDetails:
                input.destinationDetails ??
                null,
            }),
          },
        );

        const payload = (await response
          .json()
          .catch(() => null)) as
          | QuoteApiResponse
          | null;

        if (
          !response.ok ||
          !payload?.success ||
          !payload.quote
        ) {
          if (mountedRef.current) {
            setFieldErrors(
              payload?.fieldErrors ?? {},
            );

            setErrorCode(
              payload?.code ?? null,
            );
          }

          throw new Error(
            payload?.message ||
              "The withdrawal quote could not be created.",
          );
        }

        if (
          !controller.signal.aborted &&
          mountedRef.current
        ) {
          setQuote(payload.quote);
          setError(null);
          setErrorCode(null);
          setFieldErrors({});
        }

        return payload.quote;
      } catch (requestError: unknown) {
        if (
          isAbortError(requestError) ||
          controller.signal.aborted
        ) {
          return null;
        }

        if (mountedRef.current) {
          setQuote(null);

          setError(
            requestError instanceof Error
              ? requestError.message
              : "The withdrawal quote could not be created.",
          );
        }

        return null;
      } finally {
        if (
          requestControllerRef.current ===
            controller &&
          mountedRef.current
        ) {
          requestControllerRef.current =
            null;

          setLoading(false);
        }
      }
    },
    [],
  );

  const clearQuote =
    useCallback((): void => {
      requestControllerRef.current?.abort();
      requestControllerRef.current =
        null;

      setQuote(null);
      setLoading(false);
      setError(null);
      setErrorCode(null);
      setFieldErrors({});
    }, []);

  const clearError =
    useCallback((): void => {
      setError(null);
      setErrorCode(null);
      setFieldErrors({});
    }, []);

  return {
    quote,
    loading,
    error,
    errorCode,
    fieldErrors,
    createQuote,
    clearQuote,
    clearError,
  };
}