"use client";

import {
  useCallback,
  useState,
} from "react";

import type {
  TransferQuote,
} from "@/lib/transfers/types";

type CreateQuoteInput = {
  sourceAccountId: string;
  recipientAccountId: string;
  amount: string;
  currency: string;
};

type TransferQuoteResponse = {
  success?: boolean;
  quote?: TransferQuote;
  message?: string;
};

type UseTransferQuoteOptions = Readonly<{
  endpoint?: string;
}>;

type UseTransferQuoteResult = {
  quote: TransferQuote | null;
  isCreatingQuote: boolean;
  error: string | null;
  createQuote: (
    input: CreateQuoteInput,
  ) => Promise<TransferQuote | null>;
  clearQuote: () => void;
  clearError: () => void;
};

export function useTransferQuote(
  options: UseTransferQuoteOptions = {},
): UseTransferQuoteResult {
  const {
    endpoint =
      "/api/banking/transfers/quote",
  } = options;

  const [quote, setQuote] =
    useState<TransferQuote | null>(null);
  const [
    isCreatingQuote,
    setIsCreatingQuote,
  ] = useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const createQuote = useCallback(
    async (
      input: CreateQuoteInput,
    ): Promise<TransferQuote | null> => {
      if (isCreatingQuote) {
        return null;
      }

      setIsCreatingQuote(true);
      setError(null);
      setQuote(null);

      try {
        const response = await fetch(
          endpoint,
          {
            method: "POST",
            cache: "no-store",
            credentials:
              "same-origin",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(input),
          },
        );

        const payload =
          (await response.json()) as TransferQuoteResponse;

        if (
          !response.ok ||
          !payload.quote
        ) {
          throw new Error(
            payload.message ||
              "The transfer quote could not be created.",
          );
        }

        setQuote(payload.quote);

        return payload.quote;
      } catch (quoteError) {
        setError(
          quoteError instanceof Error
            ? quoteError.message
            : "The transfer quote could not be created.",
        );

        return null;
      } finally {
        setIsCreatingQuote(false);
      }
    },
    [
      endpoint,
      isCreatingQuote,
    ],
  );

  const clearQuote = useCallback(() => {
    setQuote(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    quote,
    isCreatingQuote,
    error,
    createQuote,
    clearQuote,
    clearError,
  };
}

export default useTransferQuote;
