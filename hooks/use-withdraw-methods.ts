"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  WithdrawMethod,
} from "@/lib/withdraw/types";

type UseWithdrawMethodsOptions = {
  accountId: string | null | undefined;
  countryCode?: string | null;
  currency?: string | null;
  enabled?: boolean;
  autoSelectFirstAvailable?: boolean;
};

type WithdrawMethodsApiResponse = {
  success?: boolean;
  account?: {
    id: string;
    publicId: string;
    displayName?: string;
    currency: string;
    countryCode: string;
    availableBalance?: string;
  };
  methods?: Array<
    WithdrawMethod & {
      description?: string;
    }
  >;
  message?: string;
  code?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type UseWithdrawMethodsResult = {
  methods: WithdrawMethod[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  errorCode: string | null;
  fieldErrors: Record<string, string[] | undefined>;
  selectedMethod: WithdrawMethod | null;
  selectedMethodId: string | null;
  hasMethods: boolean;
  selectMethod: (methodId: string) => void;
  refresh: () => Promise<void>;
  reset: () => void;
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
  const searchParams = new URLSearchParams();

  searchParams.set("accountId", accountId);

  if (countryCode?.trim()) {
    searchParams.set(
      "countryCode",
      countryCode.trim().toUpperCase(),
    );
  }

  if (currency?.trim()) {
    searchParams.set(
      "currency",
      currency.trim().toUpperCase(),
    );
  }

  return `/api/withdraw/methods?${searchParams.toString()}`;
}

function isAbortError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    error.name === "AbortError"
  );
}

function normalizeMethods(
  methods:
    | Array<
        WithdrawMethod & {
          description?: string;
        }
      >
    | undefined,
): WithdrawMethod[] {
  if (!methods) {
    return [];
  }

  return methods
    .filter((method) => Boolean(method?.id))
    .map((method) => ({
      ...method,
      processingTimeDescription:
        method.processingTimeDescription ||
        method.description ||
        "Processing time depends on the selected withdrawal method.",
      supportsRecurringWithdrawal:
        method.supportsRecurringWithdrawal ?? false,
      metadata: method.metadata ?? null,
    }))
    .sort((left, right) => {
      if (left.priority !== right.priority) {
        return left.priority - right.priority;
      }

      return left.name.localeCompare(right.name);
    });
}

export function useWithdrawMethods({
  accountId,
  countryCode,
  currency,
  enabled = true,
  autoSelectFirstAvailable = true,
}: UseWithdrawMethodsOptions): UseWithdrawMethodsResult {
  const [methods, setMethods] = useState<WithdrawMethod[]>(
    [],
  );
  const [selectedMethodId, setSelectedMethodId] =
    useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] =
    useState<string | null>(null);
  const [errorCode, setErrorCode] =
    useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  const abortControllerRef =
    useRef<AbortController | null>(null);

  const requestSequenceRef = useRef(0);
  const mountedRef = useRef(true);

  const reset = useCallback((): void => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    setMethods([]);
    setSelectedMethodId(null);
    setLoading(false);
    setRefreshing(false);
    setError(null);
    setErrorCode(null);
    setFieldErrors({});
  }, []);

  const clearError = useCallback((): void => {
    setError(null);
    setErrorCode(null);
    setFieldErrors({});
  }, []);

  const loadMethods = useCallback(
    async ({
      isRefresh = false,
    }: {
      isRefresh?: boolean;
    } = {}): Promise<void> => {
      if (!enabled || !accountId) {
        reset();
        return;
      }

      abortControllerRef.current?.abort();

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const requestSequence =
        requestSequenceRef.current + 1;

      requestSequenceRef.current = requestSequence;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);
        setErrorCode(null);
        setFieldErrors({});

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
          .catch(() => null)) as
          | WithdrawMethodsApiResponse
          | null;

        if (!response.ok || !payload?.success) {
          const message =
            payload?.message ||
            "Withdrawal methods could not be loaded.";

          if (payload?.fieldErrors) {
            setFieldErrors(payload.fieldErrors);
          }

          setErrorCode(payload?.code ?? null);

          throw new Error(message);
        }

        const nextMethods = normalizeMethods(
          payload.methods,
        );

        if (
          !mountedRef.current ||
          requestSequence !==
            requestSequenceRef.current
        ) {
          return;
        }

        setMethods(nextMethods);

        setSelectedMethodId((current) => {
          const currentMethod = current
            ? nextMethods.find(
                (method) => method.id === current,
              )
            : null;

          if (
            currentMethod &&
            currentMethod.enabled
          ) {
            return currentMethod.id;
          }

          if (!autoSelectFirstAvailable) {
            return null;
          }

          return (
            nextMethods.find(
              (method) => method.enabled,
            )?.id ?? null
          );
        });
      } catch (requestError) {
        if (isAbortError(requestError)) {
          return;
        }

        if (
          !mountedRef.current ||
          requestSequence !==
            requestSequenceRef.current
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
          mountedRef.current &&
          requestSequence ===
            requestSequenceRef.current
        ) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [
      accountId,
      autoSelectFirstAvailable,
      countryCode,
      currency,
      enabled,
      reset,
    ],
  );

  const refresh = useCallback(async (): Promise<void> => {
    await loadMethods({
      isRefresh: true,
    });
  }, [loadMethods]);

  const selectMethod = useCallback(
    (methodId: string): void => {
      const method = methods.find(
        (item) => item.id === methodId,
      );

      if (!method || !method.enabled) {
        return;
      }

      setSelectedMethodId(method.id);
      clearError();
    },
    [clearError, methods],
  );

  useEffect(() => {
    mountedRef.current = true;

    void loadMethods();

    return () => {
      mountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, [loadMethods]);

  useEffect(() => {
    setSelectedMethodId(null);
  }, [accountId]);

  const selectedMethod = useMemo(
    () =>
      methods.find(
        (method) =>
          method.id === selectedMethodId,
      ) ?? null,
    [methods, selectedMethodId],
  );

  return {
    methods,
    loading,
    refreshing,
    error,
    errorCode,
    fieldErrors,
    selectedMethod,
    selectedMethodId,
    hasMethods: methods.length > 0,
    selectMethod,
    refresh,
    reset,
    clearError,
  };
}