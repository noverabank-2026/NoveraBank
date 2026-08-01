"use client";

import {
  useCallback,
  useRef,
  useState,
} from "react";

type SensitiveCardDetails = Readonly<{
  fullNumber: string;
  cvv: string;
  expiryMonth: number;
  expiryYear: number;
  expiresAt: string;
}>;

type SensitiveCardDetailsResponse =
  | Readonly<{
      success: true;
      data: SensitiveCardDetails;
    }>
  | Readonly<{
      success: false;
      code?: string;
      message?: string;
    }>;

type UseCardSensitiveDetailsOptions =
  Readonly<{
    cardId: string;
  }>;

type UseCardSensitiveDetailsResult =
  Readonly<{
    details: SensitiveCardDetails | null;
    loading: boolean;
    error: string | null;
    reveal: () => Promise<SensitiveCardDetails>;
    clear: () => void;
  }>;

export function useCardSensitiveDetails({
  cardId,
}: UseCardSensitiveDetailsOptions): UseCardSensitiveDetailsResult {
  const [details, setDetails] =
    useState<SensitiveCardDetails | null>(
      null,
    );

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const requestControllerRef =
    useRef<AbortController | null>(
      null,
    );

  const clear = useCallback(() => {
    requestControllerRef.current?.abort();
    requestControllerRef.current = null;

    setDetails(null);
    setError(null);
    setLoading(false);
  }, []);

  const reveal =
    useCallback(async (): Promise<SensitiveCardDetails> => {
      const normalizedCardId =
        cardId.trim();

      if (!normalizedCardId) {
        const message =
          "A valid card identifier is required.";

        setError(message);

        throw new Error(message);
      }

      requestControllerRef.current?.abort();

      const controller =
        new AbortController();

      requestControllerRef.current =
        controller;

      setLoading(true);
      setError(null);

      try {
        const response =
          await fetch(
            `/api/banking/cards/${encodeURIComponent(
              normalizedCardId,
            )}/sensitive-details`,
            {
              method: "GET",

              headers: {
                Accept:
                  "application/json",
              },

              cache: "no-store",

              credentials:
                "include",

              signal:
                controller.signal,
            },
          );

        const payload =
          (await response
            .json()
            .catch(() => null)) as
            | SensitiveCardDetailsResponse
            | null;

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
              : "We could not securely retrieve your card details.";

          setError(message);

          throw new Error(message);
        }

        const data =
          payload.data;

        if (
          !data.fullNumber ||
          !data.cvv
        ) {
          const message =
            "The card details returned by the server are incomplete.";

          setError(message);

          throw new Error(message);
        }

        setDetails(data);

        return data;
      } catch (error) {
        if (
          error instanceof DOMException &&
          error.name ===
            "AbortError"
        ) {
          throw error;
        }

        const message =
          error instanceof Error
            ? error.message
            : "We could not securely retrieve your card details.";

        setError(message);

        throw error instanceof Error
          ? error
          : new Error(message);
      } finally {
        if (
          requestControllerRef.current ===
          controller
        ) {
          requestControllerRef.current =
            null;

          setLoading(false);
        }
      }
    }, [cardId]);

  return {
    details,
    loading,
    error,
    reveal,
    clear,
  };
}