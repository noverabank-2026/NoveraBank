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

export function useLoanCalculator() {
  const [result, setResult] = useState<LoanQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  const calculate = useCallback(
    async (input: LoanQuoteInput): Promise<LoanQuote | null> => {
      try {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        const response = await fetch("/api/loans/calculator", {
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
            payload?.message ||
              "The loan estimate could not be calculated.",
          );
        }

        const quote = payload.quote ?? null;
        setResult(quote);
        return quote;
      } catch (requestError) {
        setResult(null);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The loan estimate could not be calculated.",
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    result,
    calculate,
    loading,
    error,
    fieldErrors,
    reset: () => {
      setResult(null);
      setError(null);
      setFieldErrors({});
    },
  };
}
