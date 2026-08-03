"use client";

import {
  useCallback,
  useState,
} from "react";

import type {
  CancelDepositResponse,
  DepositDetails,
} from "@/types/deposit";

type UseCancelDepositResult = {
  deposit: DepositDetails | null;
  cancelled: boolean;
  loading: boolean;
  error: string | null;
  cancelDeposit: (
    depositId: string,
  ) => Promise<DepositDetails | null>;
  reset: () => void;
};

export function useCancelDeposit(): UseCancelDepositResult {
  const [deposit, setDeposit] =
    useState<DepositDetails | null>(
      null,
    );

  const [cancelled, setCancelled] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const reset = useCallback(() => {
    setDeposit(null);
    setCancelled(false);
    setLoading(false);
    setError(null);
  }, []);

  const cancelDeposit = useCallback(
    async (
      depositId: string,
    ): Promise<DepositDetails | null> => {
      const normalizedDepositId =
        depositId.trim();

      if (!normalizedDepositId) {
        setError(
          "The deposit ID is required.",
        );
        return null;
      }

      try {
        setLoading(true);
        setError(null);
        setCancelled(false);

        const response = await fetch(
          `/api/deposits/${encodeURIComponent(
            normalizedDepositId,
          )}/cancel`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type":
                "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              confirmed: true,
            }),
          },
        );

        const payload =
          (await response
            .json()
            .catch(() => null)) as
            | CancelDepositResponse
            | null;

        if (
          !response.ok ||
          !payload?.success ||
          !payload.deposit
        ) {
          throw new Error(
            payload?.message ||
              "The deposit request could not be cancelled.",
          );
        }

        setDeposit(payload.deposit);
        setCancelled(true);

        return payload.deposit;
      } catch (requestError: unknown) {
        setDeposit(null);
        setCancelled(false);

        setError(
          requestError instanceof Error
            ? requestError.message
            : "The deposit request could not be cancelled.",
        );

        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    deposit,
    cancelled,
    loading,
    error,
    cancelDeposit,
    reset,
  };
}
