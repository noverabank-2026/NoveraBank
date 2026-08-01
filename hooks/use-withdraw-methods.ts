"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type {
  WithdrawMethod,
} from "@/lib/withdraw/types";

type UseWithdrawMethodsOptions = {
  accountId: string | null | undefined;
  countryCode?: string | null;
  currency?: string | null;
  enabled?: boolean;
};

type WithdrawMethodsResponse = {
  success?: boolean;
  methods?: WithdrawMethod[];
  message?: string;
  code?: string;
};

export type UseWithdrawMethodsResult = {
  methods: WithdrawMethod[];
  loading: boolean;
  error: string | null;
  selectedMethod: WithdrawMethod | null;
  selectedMethodId: string | null;
  selectMethod: (methodId: string) => void;
  refresh: () => Promise<void>;
  clearError: () => void;
};

function buildMethodsUrl({
  accountId,
  countryCode,
  currency,
}: {
  accountId: string;
  countryCode?: string | null;
  currency?: string | null;
}): string {
  const searchParams = new URLSearchParams({
    accountId,
  });

  if (countryCode) {
    searchParams.set(
      "countryCode",
      countryCode.toUpperCase(),
    );
  }

  if (currency) {
    searchParams.set(
      "currency",
      currency.toUpperCase(),
    );
  }

  return `/api/withdraw/methods?${searchParams.toString()}`;
}

export function useWithdrawMethods({
  accountId,
  countryCode,
  currency,
  enabled = true,
}: UseWithdrawMethodsOptions): UseWithdrawMethodsResult {
  const [methods, setMethods] = useState<WithdrawMethod[]>([]);
  const [selectedMethodId, setSelectedMethodId] =
    useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef =
    useRef<AbortController | null>(null);

  const loadMethods = useCallback(async (): Promise<void> => {
    if (!enabled || !accountId) {
      abortControllerRef.current?.abort();
      setMethods([]);
      setSelectedMethodId(null);
      setLoading(false);
      setError(null);
      return;
    }

    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        buildMethodsUrl({
          accountId,
          countryCode,
          currency,
        }),
        {
          method: "GET",
          cache: "no-store",
          credentials: "include",
          signal: controller.signal,
          headers: {
            Accept: "application/json",
          },
        },
      );

      const payload = (await response
        .json()
        .catch(() => null)) as WithdrawMethodsResponse | null;

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message ||
            "Withdrawal methods could not be loaded.",
        );
      }

      const nextMethods = payload.methods ?? [];

      setMethods(nextMethods);
      setSelectedMethodId((current) => {
        if (
          current &&
          nextMethods.some(
            (method) =>
              method.id === current && method.enabled,
          )
        ) {
          return current;
        }

        return (
          nextMethods.find((method) => method.enabled)?.id ??
          null
        );
      });
    } catch (requestError) {
      if (
        requestError instanceof DOMException &&
        requestError.name === "AbortError"
      ) {
        return;
      }

      setMethods([]);
      setSelectedMethodId(null);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Withdrawal methods could not be loaded.",
      );
    } finally {
      if (
        abortControllerRef.current === controller
      ) {
        setLoading(false);
      }
    }
  }, [
    accountId,
    countryCode,
    currency,
    enabled,
  ]);

  useEffect(() => {
    void loadMethods();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [loadMethods]);

  const selectMethod = useCallback(
    (methodId: string): void => {
      const method = methods.find(
        (item) => item.id === methodId,
      );

      if (!method?.enabled) {
        return;
      }

      setSelectedMethodId(methodId);
      setError(null);
    },
    [methods],
  );

  const selectedMethod =
    methods.find(
      (method) => method.id === selectedMethodId,
    ) ?? null;

  return {
    methods,
    loading,
    error,
    selectedMethod,
    selectedMethodId,
    selectMethod,
    refresh: loadMethods,
    clearError: () => setError(null),
  };
}
