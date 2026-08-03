"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  DepositPaymentMethod,
  DepositMethodsResponse,
} from "@/types/deposit-method";

type UseDepositMethodsResult = {
  methods: DepositPaymentMethod[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export function useDepositMethods(
  enabled = true,
): UseDepositMethodsResult {
  const [methods, setMethods] = useState<
    DepositPaymentMethod[]
  >([]);

  const [loading, setLoading] =
    useState(enabled);

  const [error, setError] =
    useState<string | null>(null);

  const refresh = useCallback(
    async (): Promise<void> => {
      if (!enabled) {
        setMethods([]);
        setLoading(false);
        setError(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          "/api/deposits/methods",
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
            | DepositMethodsResponse
            | null;

        if (
          !response.ok ||
          !payload?.success
        ) {
          throw new Error(
            payload?.message ||
              "Deposit methods could not be loaded.",
          );
        }

        setMethods(payload.methods ?? []);
      } catch (requestError: unknown) {
        setMethods([]);

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Deposit methods could not be loaded.",
        );
      } finally {
        setLoading(false);
      }
    },
    [enabled],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    methods,
    loading,
    error,
    refresh,
  };
}
