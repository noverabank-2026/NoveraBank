"use client";

import { useCallback, useEffect, useState } from "react";

import type { LoanDetails } from "@/types/loan";

type ResponsePayload = {
  success?: boolean;
  loan?: LoanDetails;
  message?: string;
};

export function useLoan(
  loanId: string | null | undefined,
  enabled = true,
) {
  const [loan, setLoan] = useState<LoanDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    if (!enabled || !loanId) {
      setLoan(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `/api/loans/${encodeURIComponent(loanId)}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: { Accept: "application/json" },
        },
      );

      const payload = (await response.json().catch(() => null)) as
        | ResponsePayload
        | null;

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || "The loan could not be loaded.");
      }

      setLoan(payload.loan ?? null);
    } catch (requestError) {
      setLoan(null);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The loan could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [enabled, loanId]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    loan,
    loading,
    error,
    refresh: load,
    clearError: () => setError(null),
  };
}
