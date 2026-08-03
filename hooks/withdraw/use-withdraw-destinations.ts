"use client";

import type { WithdrawalMethodType } from "@prisma/client";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type UseWithdrawDestinationsOptions = {
  methodType?: WithdrawalMethodType | null;
  enabled?: boolean;
  autoSelectDefault?: boolean;
};

type WithdrawDestinationsApiResponse = {
  success?: boolean;
  destinations?: WithdrawalDestinationView[];
  message?: string;
  code?: string;
};

function isAbortError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    error.name === "AbortError"
  );
}

export function useWithdrawDestinations({
  methodType = null,
  enabled = true,
  autoSelectDefault = true,
}: UseWithdrawDestinationsOptions = {}) {
  const [destinations, setDestinations] = useState<
    WithdrawalDestinationView[]
  >([]);
  const [selectedDestinationId, setSelectedDestinationId] =
    useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(
    async (refresh = false): Promise<void> => {
      if (!enabled) {
        controllerRef.current?.abort();
        setDestinations([]);
        setSelectedDestinationId(null);
        setError(null);
        setErrorCode(null);
        return;
      }

      controllerRef.current?.abort();

      const controller = new AbortController();
      controllerRef.current = controller;

      try {
        if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);
        setErrorCode(null);

        const params = new URLSearchParams();

        if (methodType) {
          params.set("methodType", methodType);
        }

        const response = await fetch(
          `/api/withdraw/destinations${
            params.size > 0 ? `?${params.toString()}` : ""
          }`,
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
          | WithdrawDestinationsApiResponse
          | null;

        if (!response.ok || !payload?.success) {
          setErrorCode(payload?.code ?? null);

          throw new Error(
            payload?.message ||
              "Withdrawal destinations could not be loaded.",
          );
        }

        const nextDestinations = (
          payload.destinations ?? []
        ).filter(
          (destination) =>
            destination.isActive &&
            (!methodType ||
              destination.methodType === methodType),
        );

        setDestinations(nextDestinations);

        setSelectedDestinationId((current) => {
          if (
            current &&
            nextDestinations.some(
              (destination) =>
                destination.id === current,
            )
          ) {
            return current;
          }

          if (!autoSelectDefault) {
            return null;
          }

          return (
            nextDestinations.find(
              (destination) =>
                destination.isDefault,
            )?.id ??
            nextDestinations[0]?.id ??
            null
          );
        });
      } catch (requestError) {
        if (isAbortError(requestError)) {
          return;
        }

        setDestinations([]);
        setSelectedDestinationId(null);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Withdrawal destinations could not be loaded.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [autoSelectDefault, enabled, methodType],
  );

  useEffect(() => {
    void load();

    return () => {
      controllerRef.current?.abort();
    };
  }, [load]);

  useEffect(() => {
    setSelectedDestinationId(null);
  }, [methodType]);

  const selectedDestination = useMemo(
    () =>
      destinations.find(
        (destination) =>
          destination.id ===
          selectedDestinationId,
      ) ?? null,
    [destinations, selectedDestinationId],
  );

  const selectDestination = useCallback(
    (destinationId: string): void => {
      const destination = destinations.find(
        (item) => item.id === destinationId,
      );

      if (!destination || !destination.isActive) {
        return;
      }

      setSelectedDestinationId(
        destination.id,
      );
      setError(null);
      setErrorCode(null);
    },
    [destinations],
  );

  return {
    destinations,
    selectedDestination,
    selectedDestinationId,
    loading,
    refreshing,
    error,
    errorCode,
    hasDestinations: destinations.length > 0,
    selectDestination,
    refresh: () => load(true),
    clearSelection: () =>
      setSelectedDestinationId(null),
    clearError: () => {
      setError(null);
      setErrorCode(null);
    },
  };
}
