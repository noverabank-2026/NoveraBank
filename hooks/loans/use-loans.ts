"use client";

import { useCallback, useEffect, useState } from "react";

import type { LoanDashboardSummary, LoanSummary } from "@/types/loan";
import type { LoanApplicationView } from "@/types/loan-application";

type ResponsePayload = {
  success?: boolean;
  loans?: LoanSummary[];
  applications?: LoanApplicationView[];
  summary?: LoanDashboardSummary;
  message?: string;
};

const EMPTY_SUMMARY: LoanDashboardSummary = {
  totalLoanBalance: 0,
  activeLoans: 0,
  averageInterestRate: 0,
  nextPaymentAmount: null,
  nextPaymentDate: null,
  currency: "EUR",
};

export function useLoans(enabled = true) {
  const [loans, setLoans] = useState<LoanSummary[]>([]);
  const [applications, setApplications] = useState<LoanApplicationView[]>([]);
  const [summary, setSummary] = useState<LoanDashboardSummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    if (!enabled) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/loans", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      const payload = (await response.json().catch(() => null)) as
        | ResponsePayload
        | null;

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || "Loans could not be loaded.");
      }

      setLoans(payload.loans ?? []);
      setApplications(payload.applications ?? []);
      setSummary(payload.summary ?? EMPTY_SUMMARY);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Loans could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    loans,
    applications,
    summary,
    loading,
    error,
    refresh: load,
    clearError: () => setError(null),
  };
}
