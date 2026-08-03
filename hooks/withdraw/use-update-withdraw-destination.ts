"use client";

import { useCallback, useState } from "react";

import type {
  UpdateWithdrawalDestinationInput,
  WithdrawalDestinationView,
} from "@/lib/withdraw/destinations/types";

type ApiResponse = {
  success?: boolean;
  destination?: WithdrawalDestinationView;
  message?: string;
  fieldErrors?: Record<
    string,
    string[] | undefined
  >;
};

export function useUpdateWithdrawDestination() {
  const [loading, setLoading] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);
  const [fieldErrors, setFieldErrors] =
    useState<
      Record<string, string[] | undefined>
    >({});

  const updateDestination = useCallback(
    async ({
      destinationId,
      input,
    }: {
      destinationId: string;
      input: UpdateWithdrawalDestinationInput;
    }): Promise<WithdrawalDestinationView | null> => {
      try {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        const response = await fetch(
          `/api/withdraw/destinations/${encodeURIComponent(
            destinationId,
          )}`,
          {
            method: "PATCH",
            credentials: "include",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify(input),
          },
        );

        const payload = (await response
          .json()
          .catch(() => null)) as
          | ApiResponse
          | null;

        if (!response.ok || !payload?.success) {
          setFieldErrors(
            payload?.fieldErrors ?? {},
          );

          throw new Error(
            payload?.message ||
              "The withdrawal destination could not be updated.",
          );
        }

        return payload.destination ?? null;
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The withdrawal destination could not be updated.",
        );

        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    updateDestination,
    loading,
    error,
    fieldErrors,
    clearError: () => {
      setError(null);
      setFieldErrors({});
    },
  };
}
