"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const DEFAULT_TRACKING_ERROR_MESSAGE =
  "Card delivery tracking could not be loaded.";

const MINIMUM_REFRESH_INTERVAL_MS =
  5_000;

export type CardOrderTrackingEvent =
  Readonly<{
    id: string;
    status: string;
    title: string;
    description?: string | null;
    location?: string | null;
    occurredAt: string;
    formattedDate: string;
  }>;

export type CardOrderTrackingData =
  Readonly<{
    orderId: string;
    reference: string;
    status: string;
    carrierName?: string | null;
    trackingNumber?: string | null;
    estimatedDelivery?: string | null;
    events: CardOrderTrackingEvent[];
  }>;

type TrackingSuccessResponse =
  Readonly<{
    success: true;
    tracking: CardOrderTrackingData;
  }>;

type TrackingErrorResponse =
  Readonly<{
    success: false;
    code?: string;
    message?: string;
  }>;

type TrackingResponse =
  | TrackingSuccessResponse
  | TrackingErrorResponse;

type UseCardOrderTrackingOptions =
  Readonly<{
    orderId: string;
    autoLoad?: boolean;
    refreshIntervalMs?: number | null;
  }>;

type UseCardOrderTrackingResult =
  Readonly<{
    tracking: CardOrderTrackingData | null;
    isLoading: boolean;
    isRefreshing: boolean;
    error: string | null;
    hasLoaded: boolean;
    refresh: () => Promise<void>;
    clearError: () => void;
  }>;

function isTrackingData(
  value: unknown,
): value is CardOrderTrackingData {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const tracking =
    value as Record<
      string,
      unknown
    >;

  return (
    typeof tracking.orderId ===
      "string" &&
    typeof tracking.reference ===
      "string" &&
    typeof tracking.status ===
      "string" &&
    Array.isArray(
      tracking.events,
    )
  );
}

async function readTrackingResponse(
  response: Response,
): Promise<TrackingResponse | null> {
  try {
    const payload: unknown =
      await response.json();

    if (
      !payload ||
      typeof payload !== "object"
    ) {
      return null;
    }

    const record =
      payload as Record<
        string,
        unknown
      >;

    if (
      record.success === true &&
      isTrackingData(
        record.tracking,
      )
    ) {
      return {
        success: true,
        tracking:
          record.tracking,
      };
    }

    if (
      record.success === false
    ) {
      return {
        success: false,
        code:
          typeof record.code ===
          "string"
            ? record.code
            : undefined,
        message:
          typeof record.message ===
          "string"
            ? record.message
            : undefined,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export function useCardOrderTracking({
  orderId,
  autoLoad = true,
  refreshIntervalMs = null,
}: UseCardOrderTrackingOptions): UseCardOrderTrackingResult {
  const normalizedOrderId =
    orderId.trim();

  const [
    tracking,
    setTracking,
  ] =
    useState<CardOrderTrackingData | null>(
      null,
    );

  const [
    isLoading,
    setIsLoading,
  ] = useState(false);

  const [
    isRefreshing,
    setIsRefreshing,
  ] = useState(false);

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null,
    );

  const [
    hasLoaded,
    setHasLoaded,
  ] = useState(false);

  const abortControllerRef =
    useRef<AbortController | null>(
      null,
    );

  const mountedRef =
    useRef(true);

  const requestIdRef =
    useRef(0);

  const trackingRef =
    useRef<CardOrderTrackingData | null>(
      null,
    );

  useEffect(() => {
    trackingRef.current =
      tracking;
  }, [tracking]);

  const clearError =
    useCallback(() => {
      setError(null);
    }, []);

  const loadTracking =
    useCallback(async (): Promise<void> => {
      if (!normalizedOrderId) {
        setTracking(null);
        setError(
          "A valid card order identifier is required.",
        );
        setHasLoaded(true);
        setIsLoading(false);
        setIsRefreshing(false);

        return;
      }

      abortControllerRef.current?.abort();

      const controller =
        new AbortController();

      abortControllerRef.current =
        controller;

      requestIdRef.current += 1;

      const currentRequestId =
        requestIdRef.current;

      const hasExistingTracking =
        trackingRef.current !==
        null;

      if (hasExistingTracking) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError(null);

      try {
        const response =
          await fetch(
            `/api/banking/cards/order-physical/${encodeURIComponent(
              normalizedOrderId,
            )}/tracking`,
            {
              method: "GET",
              headers: {
                Accept:
                  "application/json",
              },
              cache:
                "no-store",
              credentials:
                "same-origin",
              signal:
                controller.signal,
            },
          );

        const payload =
          await readTrackingResponse(
            response,
          );

        if (
          !response.ok ||
          !payload ||
          payload.success !== true
        ) {
          const message =
            payload &&
            payload.success === false &&
            payload.message
              ? payload.message
              : DEFAULT_TRACKING_ERROR_MESSAGE;

          throw new Error(
            message,
          );
        }

        if (
          !mountedRef.current ||
          currentRequestId !==
            requestIdRef.current
        ) {
          return;
        }

        setTracking(
          payload.tracking,
        );

        setError(null);
      } catch (trackingError) {
        if (
          trackingError instanceof
            DOMException &&
          trackingError.name ===
            "AbortError"
        ) {
          return;
        }

        if (
          !mountedRef.current ||
          currentRequestId !==
            requestIdRef.current
        ) {
          return;
        }

        setError(
          trackingError instanceof
            Error
            ? trackingError.message
            : DEFAULT_TRACKING_ERROR_MESSAGE,
        );
      } finally {
        if (
          !mountedRef.current ||
          currentRequestId !==
            requestIdRef.current
        ) {
          return;
        }

        setIsLoading(false);
        setIsRefreshing(false);
        setHasLoaded(true);

        if (
          abortControllerRef.current ===
          controller
        ) {
          abortControllerRef.current =
            null;
        }
      }
    }, [normalizedOrderId]);

  useEffect(() => {
    mountedRef.current =
      true;

    return () => {
      mountedRef.current =
        false;

      abortControllerRef.current?.abort();
      abortControllerRef.current =
        null;
    };
  }, []);

  useEffect(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current =
      null;

    trackingRef.current =
      null;

    setTracking(null);
    setError(null);
    setHasLoaded(false);
    setIsLoading(false);
    setIsRefreshing(false);

    if (
      autoLoad &&
      normalizedOrderId
    ) {
      void loadTracking();
    }
  }, [
    autoLoad,
    loadTracking,
    normalizedOrderId,
  ]);

  useEffect(() => {
    if (
      !normalizedOrderId ||
      !refreshIntervalMs ||
      refreshIntervalMs <
        MINIMUM_REFRESH_INTERVAL_MS
    ) {
      return;
    }

    const intervalId =
      window.setInterval(() => {
        void loadTracking();
      }, refreshIntervalMs);

    return () => {
      window.clearInterval(
        intervalId,
      );
    };
  }, [
    loadTracking,
    normalizedOrderId,
    refreshIntervalMs,
  ]);

  return {
    tracking,
    isLoading,
    isRefreshing,
    error,
    hasLoaded,
    refresh:
      loadTracking,
    clearError,
  };
}

export default useCardOrderTracking;