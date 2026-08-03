"use client";

import { useCallback, useState } from "react";

type ApiResponse = {
  success?: boolean;
  message?: string;
};

export function useDeleteWithdrawDestination() {
  const [loading, setLoading] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const deleteDestination = useCallback(
    async (
      destinationId: string,
    ): Promise<boolean> => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/withdraw/destinations/${encodeURIComponent(
            destinationId,
          )}`,
          {
            method: "DELETE",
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
              "The withdrawal destination could not be removed.",
          );
        }

        return true;
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The withdrawal destination could not be removed.",
        );

        return false;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    deleteDestination,
    loading,
    error,
    clearError: () => setError(null),
  };
}
