"use client";

import {
  useCallback,
  useState,
} from "react";

import type {
  CreateDepositRequest,
  CreateDepositResponse,
  DepositDetails,
} from "@/types/deposit";

type UseCreateDepositResult = {
  deposit: DepositDetails | null;
  loading: boolean;
  error: string | null;
  fieldErrors: Record<
    string,
    string[] | undefined
  >;
  createDeposit: (
    input: CreateDepositRequest,
  ) => Promise<DepositDetails | null>;
  reset: () => void;
};

export function useCreateDeposit(): UseCreateDepositResult {
  const [deposit, setDeposit] =
    useState<DepositDetails | null>(
      null,
    );

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [fieldErrors, setFieldErrors] =
    useState<
      Record<
        string,
        string[] | undefined
      >
    >({});

  const reset = useCallback(() => {
    setDeposit(null);
    setError(null);
    setFieldErrors({});
    setLoading(false);
  }, []);

  const createDeposit = useCallback(
    async (
      input: CreateDepositRequest,
    ): Promise<DepositDetails | null> => {
      try {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        const response = await fetch(
          "/api/deposits/create",
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type":
                "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(input),
          },
        );

        const payload =
          (await response
            .json()
            .catch(() => null)) as
            | CreateDepositResponse
            | null;

        if (
          !response.ok ||
          !payload?.success ||
          !payload.deposit
        ) {
          if (payload?.fieldErrors) {
            setFieldErrors(
              payload.fieldErrors,
            );
          }

          throw new Error(
            payload?.message ||
              "The deposit request could not be created.",
          );
        }

        setDeposit(payload.deposit);
        return payload.deposit;
      } catch (requestError: unknown) {
        setDeposit(null);

        setError(
          requestError instanceof Error
            ? requestError.message
            : "The deposit request could not be created.",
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
    loading,
    error,
    fieldErrors,
    createDeposit,
    reset,
  };
}
