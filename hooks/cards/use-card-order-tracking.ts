"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

export type CardOrderTrackingEvent = {
  id: string;
  status: string;
  title: string;
  description?: string | null;
  location?: string | null;
  occurredAt: string;
  formattedDate: string;
};

export type CardOrderTrackingData = {
  orderId: string;
  reference: string;
  status: string;
  carrierName?: string | null;
  trackingNumber?: string | null;
  estimatedDelivery?: string | null;
  events: CardOrderTrackingEvent[];
};

type TrackingResponse = {
  success?: boolean;
  tracking?: CardOrderTrackingData;
  message?: string;
};

type UseCardOrderTrackingOptions =
  Readonly<{
    orderId: string;
    autoLoad?: boolean;
    refreshIntervalMs?: number | null;
  }>;

export function useCardOrderTracking({
  orderId,
  autoLoad = true,
  refreshIntervalMs = null,
}: UseCardOrderTrackingOptions) {
  const [tracking, setTracking] =
    useState<CardOrderTrackingData | null>(
      null,
    );
  const [isLoading, setIsLoading] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const loadTracking = useCallback(
    async () => {
      if (
        !orderId ||
        isLoading
      ) {
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/banking/cards/order-physical/${encodeURIComponent(
            orderId,
          )}/tracking`,
          {
            cache: "no-store",
            credentials:
              "same-origin",
          },
        );

        const payload =
          (await response.json()) as TrackingResponse;

        if (
          !response.ok ||
          !payload.tracking
        ) {
          throw new Error(
            payload.message ||
              "Card delivery tracking could not be loaded.",
          );
        }

        setTracking(payload.tracking);
      } catch (trackingError) {
        setError(
          trackingError instanceof Error
            ? trackingError.message
            : "Card delivery tracking could not be loaded.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [
      isLoading,
      orderId,
    ],
  );

  useEffect(() => {
    if (autoLoad) {
      void loadTracking();
    }
  }, [
    autoLoad,
    loadTracking,
  ]);

  useEffect(() => {
    if (
      !refreshIntervalMs ||
      refreshIntervalMs < 5_000
    ) {
      return;
    }

    const interval =
      window.setInterval(() => {
        void loadTracking();
      }, refreshIntervalMs);

    return () =>
      window.clearInterval(interval);
  }, [
    loadTracking,
    refreshIntervalMs,
  ]);

  return {
    tracking,
    isLoading,
    error,
    refresh: loadTracking,
  };
}

export default useCardOrderTracking;
