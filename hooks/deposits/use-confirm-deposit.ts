"use client";

import {
  useCallback,
  useState,
} from "react";

import type {
  ConfirmDepositResponse,
} from "@/types/deposit-proof";

type UseConfirmDepositResult = {
  confirmed: boolean;
  lifecycleStatus:
    | "PROOF_SUBMITTED"
    | null;
  loading: boolean;
  error: string | null;
  confirmDeposit: (
    depositId: string,
  ) => Promise<boolean>;
  reset: () => void;
};

export function useConfirmDeposit(): UseConfirmDepositResult {
  const [confirmed, setConfirmed] =
    useState(false);

  const [
    lifecycleStatus,
    setLifecycleStatus,
  ] = useState<
    "PROOF_SUBMITTED" | null
  >(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const reset = useCallback(() => {
    setConfirmed(false);
    setLifecycleStatus(null);
    setLoading(false);
    setError(null);
  }, []);

  const confirmDeposit = useCallback(
    async (
      depositId: string,
    ): Promise<boolean> => {
      const normalizedDepositId =
        depositId.trim();

      if (!normalizedDepositId) {
        setError(
          "The deposit ID is required.",
        );
        return false;
      }

      try {
        setLoading(true);
        setError(null);
        setConfirmed(false);

        const response = await fetch(
          `/api/deposits/${encodeURIComponent(
            normalizedDepositId,
          )}/confirm`,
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
            | ConfirmDepositResponse
            | null;

        if (
          !response.ok ||
          !payload?.success
        ) {
          throw new Error(
            payload?.message ||
              "The deposit could not be confirmed.",
          );
        }

        setConfirmed(true);
        setLifecycleStatus(
          payload.lifecycleStatus ??
            "PROOF_SUBMITTED",
        );

        return true;
      } catch (requestError: unknown) {
        setConfirmed(false);
        setLifecycleStatus(null);

        setError(
          requestError instanceof Error
            ? requestError.message
            : "The deposit could not be confirmed.",
        );

        return false;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    confirmed,
    lifecycleStatus,
    loading,
    error,
    confirmDeposit,
    reset,
  };
}
