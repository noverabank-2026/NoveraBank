"use client";

import { useCallback, useState } from "react";

import type { LoanApplicationInput } from "@/types/loan-application";

export type LoanEligibilityResult = {
  eligible: boolean;
  canSubmit: boolean;
  informationalWarnings: string[];
  blockingReasons: string[];
};

type ResponsePayload = {
  success?: boolean;
  eligibility?: LoanEligibilityResult;
  message?: string;
};

export function useLoanEligibility() {
  const [eligibility, setEligibility] =
    useState<LoanEligibilityResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkEligibility = useCallback(
    async (
      input: LoanApplicationInput,
    ): Promise<LoanEligibilityResult | null> => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/loans/eligibility", {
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
          throw new Error(
            payload?.message ||
              "Loan eligibility could not be checked.",
          );
        }

        const result = payload.eligibility ?? null;
        setEligibility(result);
        return result;
      } catch (requestError) {
        setEligibility(null);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Loan eligibility could not be checked.",
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    eligibility,
    checkEligibility,
    loading,
    error,
    reset: () => {
      setEligibility(null);
      setError(null);
    },
  };
}
