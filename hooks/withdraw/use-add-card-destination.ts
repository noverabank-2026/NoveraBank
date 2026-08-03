"use client";

import { useCallback, useState } from "react";

import type {
  CardDestinationInput,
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

export function useAddCardDestination() {
  const [loading, setLoading] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);
  const [fieldErrors, setFieldErrors] =
    useState<
      Record<string, string[] | undefined>
    >({});

  const addCardDestination = useCallback(
    async (
      input: Omit<
        CardDestinationInput,
        "type" | "methodType"
      >,
    ): Promise<WithdrawalDestinationView | null> => {
      try {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        const response = await fetch(
          "/api/withdraw/destinations/card",
          {
            method: "POST",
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
              "The payment card could not be added.",
          );
        }

        return payload.destination ?? null;
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The payment card could not be added.",
        );

        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    addCardDestination,
    loading,
    error,
    fieldErrors,
    clearError: () => {
      setError(null);
      setFieldErrors({});
    },
  };
}
