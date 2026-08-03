"use client";

import { useCallback, useState } from "react";

import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type ApiResponse = {
  success?: boolean;
  destination?: WithdrawalDestinationView;
  message?: string;
};

export function useDefaultWithdrawDestination() {
  const [loading, setLoading] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const setDefaultDestination = useCallback(
    async (
      destinationId: string,
    ): Promise<WithdrawalDestinationView | null> => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/withdraw/destinations/${encodeURIComponent(
            destinationId,
          )}/default`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              Accept: "application/json",
            },
          },
        );

        const payload = (await response
          .json()
          .catch(() => null)) as
          | ApiResponse
          | null;

        if (!response.ok || !payload?.success) {
          throw new Error(
            payload?.message ||
              "The default withdrawal destination could not be updated.",
          );
        }

        return payload.destination ?? null;
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The default withdrawal destination could not be updated.",
        );

        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    setDefaultDestination,
    loading,
    error,
    clearError: () => setError(null),
  };
}
