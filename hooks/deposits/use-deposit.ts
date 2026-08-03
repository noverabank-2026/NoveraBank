"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  DepositDetails,
  DepositResponse,
} from "@/types/deposit";

type UseDepositResult = {
  deposit: DepositDetails | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  setDeposit: (
    deposit: DepositDetails | null,
  ) => void;
};

export function useDeposit(
  depositId: string | null | undefined,
  enabled = true,
): UseDepositResult {
  const [deposit, setDeposit] =
    useState<DepositDetails | null>(
      null,
    );

  const [loading, setLoading] =
    useState(
      Boolean(
        enabled &&
          depositId?.trim(),
      ),
    );

  const [error, setError] =
    useState<string | null>(null);

  const refresh = useCallback(
    async (): Promise<void> => {
      const normalizedDepositId =
        depositId?.trim();

      if (
        !enabled ||
        !normalizedDepositId
      ) {
        setDeposit(null);
        setLoading(false);
        setError(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/deposits/${encodeURIComponent(
            normalizedDepositId,
          )}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          },
        );

        const payload =
          (await response
            .json()
            .catch(() => null)) as
            | DepositResponse
            | null;

        if (
          !response.ok ||
          !payload?.success ||
          !payload.deposit
        ) {
          throw new Error(
            payload?.message ||
              "The deposit request could not be loaded.",
          );
        }

        setDeposit(payload.deposit);
      } catch (requestError: unknown) {
        setDeposit(null);

        setError(
          requestError instanceof Error
            ? requestError.message
            : "The deposit request could not be loaded.",
        );
      } finally {
        setLoading(false);
      }
    },
    [depositId, enabled],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    deposit,
    loading,
    error,
    refresh,
    setDeposit,
  };
}
