"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  LoanPaymentHistoryResponse,
  LoanPaymentView,
} from "@/types/loan-payment";

type ResponsePayload = LoanPaymentHistoryResponse & {
  message?: string;
};

export function useLoanPaymentHistory(
  loanId?: string | null,
  enabled = true,
) {
  const [payments, setPayments] = useState<LoanPaymentView[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    if (!enabled) return;

    try {
      setLoading(true);
      setError(null);

      const endpoint = loanId
        ? `/api/loans/payment-history?loanId=${encodeURIComponent(loanId)}`
        : "/api/loans/payment-history";

      const response = await fetch(endpoint, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      const payload = (await response.json().catch(() => null)) as
        | ResponsePayload
        | null;

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message ||
            "Loan payment history could not be loaded.",
        );
      }

      setPayments(payload.payments ?? []);
    } catch (requestError) {
      setPayments([]);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Loan payment history could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [enabled, loanId]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    payments,
    loading,
    error,
    refresh: load,
    clearError: () => setError(null),
  };
}
