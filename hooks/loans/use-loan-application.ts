"use client";

import { useCallback, useState } from "react";

import type {
  LoanApplicationInput,
  LoanApplicationResponse,
  LoanApplicationView,
} from "@/types/loan-application";

type ResponsePayload = LoanApplicationResponse & {
  fieldErrors?: Record<string, string[] | undefined>;
};

export function useLoanApplication() {
  const [application, setApplication] =
    useState<LoanApplicationView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  const submitApplication = useCallback(
    async (
      input: LoanApplicationInput,
    ): Promise<LoanApplicationView | null> => {
      try {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        const response = await fetch("/api/loans/apply", {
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
              "The loan application could not be submitted.",
          );
        }

        const result = payload.application ?? null;
        setApplication(result);
        return result;
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The loan application could not be submitted.",
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    application,
    submitApplication,
    loading,
    error,
    fieldErrors,
    reset: () => {
      setApplication(null);
      setError(null);
      setFieldErrors({});
    },
  };
}
