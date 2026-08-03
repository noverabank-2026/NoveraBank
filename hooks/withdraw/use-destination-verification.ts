"use client";

import { useCallback, useState } from "react";

import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type ApiResponse = {
  success?: boolean;
  destination?: WithdrawalDestinationView;
  message?: string;
};

export function useDestinationVerification() {
  const [loading, setLoading] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const verifyDestination = useCallback(
    async (
      destinationId: string,
    ): Promise<WithdrawalDestinationView | null> => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/withdraw/destinations/${encodeURIComponent(
            destinationId,
          )}/verify`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              confirmed: true,
            }),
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
              "The withdrawal destination could not be verified.",
          );
        }

        return payload.destination ?? null;
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The withdrawal destination could not be verified.",
        );

        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    verifyDestination,
    loading,
    error,
    clearError: () => setError(null),
  };
}
