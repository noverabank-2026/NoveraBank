"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type DestinationApiResponse = {
  success?: boolean;
  destination?: WithdrawalDestinationView;
  message?: string;
  code?: string;
};

export function useWithdrawDestination(
  destinationId: string | null | undefined,
  enabled = true,
) {
  const [destination, setDestination] =
    useState<WithdrawalDestinationView | null>(
      null,
    );
  const [loading, setLoading] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const controllerRef =
    useRef<AbortController | null>(null);

  const load = useCallback(async (): Promise<void> => {
    if (!enabled || !destinationId) {
      setDestination(null);
      setError(null);
      return;
    }

    controllerRef.current?.abort();

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `/api/withdraw/destinations/${encodeURIComponent(
          destinationId,
        )}`,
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
        | DestinationApiResponse
        | null;

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message ||
            "The withdrawal destination could not be loaded.",
        );
      }

      setDestination(
        payload.destination ?? null,
      );
    } catch (requestError) {
      if (
        requestError instanceof DOMException &&
        requestError.name === "AbortError"
      ) {
        return;
      }

      setDestination(null);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "The withdrawal destination could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [destinationId, enabled]);

  useEffect(() => {
    void load();

    return () => {
      controllerRef.current?.abort();
    };
  }, [load]);

  return {
    destination,
    loading,
    error,
    refresh: load,
  };
}
