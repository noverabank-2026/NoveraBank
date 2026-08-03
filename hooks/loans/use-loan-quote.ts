"use client";

import { useCallback, useState } from "react";

import type {
  LoanQuote,
  LoanQuoteInput,
  LoanQuoteResponse,
} from "@/types/loan-quote";

type ResponsePayload = LoanQuoteResponse & {
  fieldErrors?: Record<string, string[] | undefined>;
};

export function useLoanQuote() {
  const [quote, setQuote] = useState<LoanQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  const createQuote = useCallback(
    async (input: LoanQuoteInput): Promise<LoanQuote | null> => {
      try {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        const response = await fetch("/api/loans/quote", {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(input),
        });

        const payload = (await response.json().catch(() => null)) as
          | ResponsePayload
          | null;

        if (!response.ok || !payload?.success) {
          setFieldErrors(payload?.fieldErrors ?? {});
          throw new Error(
            payload?.message || "The loan quote could not be created.",
          );
        }

        const result = payload.quote ?? null;
        setQuote(result);
        return result;
      } catch (requestError) {
        setQuote(null);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The loan quote could not be created.",
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    quote,
    createQuote,
    loading,
    error,
    fieldErrors,
    reset: () => {
      setQuote(null);
      setError(null);
      setFieldErrors({});
    },
  };
}
