"use client";

import { useCallback, useEffect, useState } from "react";

import type { LoanProductDefinition } from "@/types/loan-product";

type ResponsePayload = {
  success?: boolean;
  products?: LoanProductDefinition[];
  message?: string;
};

export function useLoanProducts(enabled = true) {
  const [products, setProducts] = useState<LoanProductDefinition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    if (!enabled) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/loans/products", {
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
          payload?.message || "Loan products could not be loaded.",
        );
      }

      setProducts(
        (payload.products ?? [])
          .filter((product) => product.enabled)
          .sort((a, b) => a.displayOrder - b.displayOrder),
      );
    } catch (requestError) {
      setProducts([]);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Loan products could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    products,
    loading,
    error,
    refresh: load,
    clearError: () => setError(null),
  };
}
