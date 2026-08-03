"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  LoanHistoryEvent,
  LoanHistoryResponse,
} from "@/types/loan-history";

type ResponsePayload = LoanHistoryResponse & {
  message?: string;
};

type Options = {
  loanId?: string | null;
  applicationId?: string | null;
  enabled?: boolean;
};

export function useLoanHistory({
  loanId = null,
  applicationId = null,
  enabled = true,
}: Options = {}) {
  const [events, setEvents] = useState<LoanHistoryEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    if (!enabled) return;

    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();

      if (loanId) params.set("loanId", loanId);
      if (applicationId) params.set("applicationId", applicationId);

      const query = params.toString();
      const endpoint = query
        ? `/api/loans/history?${query}`
        : "/api/loans/history";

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
          payload?.message || "Loan history could not be loaded.",
        );
      }

      setEvents(payload.events ?? []);
    } catch (requestError) {
      setEvents([]);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Loan history could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [applicationId, enabled, loanId]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    events,
    loading,
    error,
    refresh: load,
    clearError: () => setError(null),
  };
}
