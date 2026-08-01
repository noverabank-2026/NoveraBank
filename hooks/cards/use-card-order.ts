"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  PhysicalCardOrderFormValues,
} from "@/hooks/cards/use-card-order-form";

const CARD_ORDER_RESULT_STORAGE_KEY =
  "novera-card-order-result";

const CARD_ORDER_QUOTE_STORAGE_KEY =
  "novera-card-order-quote";

export type PhysicalCardOrderQuote =
  Readonly<{
    quoteId: string;
    productId: string;
    accountId?: string;
    shippingMethodId: string;
    shippingMethodName?: string;
    cardFee: string;
    shippingFee: string;
    taxAmount: string;
    totalAmount: string;
    currency: string;
    formattedTotalAmount: string;
    estimatedDelivery: string;
    minimumBusinessDays?: number;
    maximumBusinessDays?: number;
    issuedAt?: string;
    expiresAt: string;
    token: string;
  }>;

export type PhysicalCardOrderResult =
  Readonly<{
    /**
     * PhysicalCardRequest.id.
     *
     * This value must be used for the tracking page.
     */
    id: string;

    /**
     * Public identifier returned by the API.
     * It currently falls back to the request ID.
     */
    publicId: string;

    /**
     * Card.id.
     *
     * This value must be used for card details,
     * not for physical-card order tracking.
     */
    cardId?: string;

    reference: string;
    status: string;
    createdAt: string;

    shippingMethodId?: string;
    shippingMethodName?: string;

    shippingFee?: string;
    formattedShippingFee?: string;

    totalAmount?: string;
    formattedTotalAmount?: string;

    estimatedDelivery?: string;

    duplicate?: boolean;
  }>;

type QuoteSuccessResponse =
  Readonly<{
    success: true;
    quote: PhysicalCardOrderQuote;
  }>;

type QuoteErrorResponse =
  Readonly<{
    success: false;
    code?: string;
    message?: string;
    fieldErrors?: Record<
      string,
      string[] | undefined
    >;
  }>;

type QuoteResponse =
  | QuoteSuccessResponse
  | QuoteErrorResponse;

type ConfirmSuccessResponse =
  Readonly<{
    success: true;
    duplicate?: boolean;
    order: PhysicalCardOrderResult;
  }>;

type ConfirmErrorResponse =
  Readonly<{
    success: false;
    code?: string;
    message?: string;
    fieldErrors?: Record<
      string,
      string[] | undefined
    >;
  }>;

type ConfirmResponse =
  | ConfirmSuccessResponse
  | ConfirmErrorResponse;

type UseCardOrderResult =
  Readonly<{
    quote: PhysicalCardOrderQuote | null;
    order: PhysicalCardOrderResult | null;
    isQuoting: boolean;
    isConfirming: boolean;
    error: string | null;

    createQuote: (
      values: PhysicalCardOrderFormValues,
    ) => Promise<PhysicalCardOrderQuote | null>;

    confirmOrder: (
      quoteToken?: string,
    ) => Promise<PhysicalCardOrderResult | null>;

    clearQuote: () => void;
    clearOrder: () => void;
    clearError: () => void;
    reset: () => void;
  }>;

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null
  );
}

function createFallbackUuid(): string {
  const bytes =
    new Uint8Array(16);

  if (
    typeof globalThis.crypto !==
      "undefined" &&
    typeof globalThis.crypto
      .getRandomValues === "function"
  ) {
    globalThis.crypto.getRandomValues(
      bytes,
    );
  } else {
    for (
      let index = 0;
      index < bytes.length;
      index += 1
    ) {
      bytes[index] =
        Math.floor(
          Math.random() * 256,
        );
    }
  }

  /*
   * RFC 4122 UUID version 4.
   */
  bytes[6] =
    (bytes[6] & 0x0f) | 0x40;

  bytes[8] =
    (bytes[8] & 0x3f) | 0x80;

  const hexadecimal =
    Array.from(
      bytes,
      (byte) =>
        byte
          .toString(16)
          .padStart(2, "0"),
    ).join("");

  return [
    hexadecimal.slice(0, 8),
    hexadecimal.slice(8, 12),
    hexadecimal.slice(12, 16),
    hexadecimal.slice(16, 20),
    hexadecimal.slice(20),
  ].join("-");
}

function createIdempotencyKey(): string {
  if (
    typeof globalThis.crypto !==
      "undefined" &&
    typeof globalThis.crypto
      .randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }

  return createFallbackUuid();
}

async function readJsonResponse(
  response: Response,
): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function getResponseMessage(
  payload: unknown,
  fallbackMessage: string,
): string {
  if (
    isRecord(payload) &&
    typeof payload.message ===
      "string" &&
    payload.message.trim()
  ) {
    return payload.message;
  }

  return fallbackMessage;
}

function isQuoteResponse(
  value: unknown,
): value is QuoteResponse {
  if (!isRecord(value)) {
    return false;
  }

  if (
    value.success === false
  ) {
    return true;
  }

  if (
    value.success !== true ||
    !isRecord(value.quote)
  ) {
    return false;
  }

  const quote =
    value.quote;

  return (
    typeof quote.quoteId ===
      "string" &&
    typeof quote.productId ===
      "string" &&
    typeof quote.shippingMethodId ===
      "string" &&
    typeof quote.formattedTotalAmount ===
      "string" &&
    typeof quote.estimatedDelivery ===
      "string" &&
    typeof quote.expiresAt ===
      "string" &&
    typeof quote.token ===
      "string"
  );
}

function isConfirmResponse(
  value: unknown,
): value is ConfirmResponse {
  if (!isRecord(value)) {
    return false;
  }

  if (
    value.success === false
  ) {
    return true;
  }

  if (
    value.success !== true ||
    !isRecord(value.order)
  ) {
    return false;
  }

  const order =
    value.order;

  return (
    typeof order.id ===
      "string" &&
    typeof order.reference ===
      "string" &&
    typeof order.status ===
      "string" &&
    typeof order.createdAt ===
      "string"
  );
}

function saveSessionValue(
  key: string,
  value: unknown,
): void {
  if (
    typeof window ===
    "undefined"
  ) {
    return;
  }

  try {
    window.sessionStorage.setItem(
      key,
      JSON.stringify(value),
    );
  } catch {
    /*
     * Storage may be disabled by the browser.
     * The active React state remains usable.
     */
  }
}

function removeSessionValue(
  key: string,
): void {
  if (
    typeof window ===
    "undefined"
  ) {
    return;
  }

  try {
    window.sessionStorage.removeItem(
      key,
    );
  } catch {
    /*
     * Ignore unavailable browser storage.
     */
  }
}

export function useCardOrder():
  UseCardOrderResult {
  const [
    quote,
    setQuote,
  ] =
    useState<PhysicalCardOrderQuote | null>(
      null,
    );

  const [
    order,
    setOrder,
  ] =
    useState<PhysicalCardOrderResult | null>(
      null,
    );

  const [
    isQuoting,
    setIsQuoting,
  ] = useState(false);

  const [
    isConfirming,
    setIsConfirming,
  ] = useState(false);

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null,
    );

  const quoteRef =
    useRef<PhysicalCardOrderQuote | null>(
      null,
    );

  const quoteRequestInProgressRef =
    useRef(false);

  const confirmationInProgressRef =
    useRef(false);

  const quoteAbortControllerRef =
    useRef<AbortController | null>(
      null,
    );

  const confirmationAbortControllerRef =
    useRef<AbortController | null>(
      null,
    );

  useEffect(() => {
    quoteRef.current =
      quote;
  }, [quote]);

  useEffect(() => {
    return () => {
      quoteAbortControllerRef.current?.abort();

      confirmationAbortControllerRef.current?.abort();

      quoteAbortControllerRef.current =
        null;

      confirmationAbortControllerRef.current =
        null;

      quoteRequestInProgressRef.current =
        false;

      confirmationInProgressRef.current =
        false;
    };
  }, []);

  const createQuote =
    useCallback(
      async (
        values: PhysicalCardOrderFormValues,
      ): Promise<PhysicalCardOrderQuote | null> => {
        if (
          quoteRequestInProgressRef.current
        ) {
          return null;
        }

        quoteRequestInProgressRef.current =
          true;

        quoteAbortControllerRef.current?.abort();

        const controller =
          new AbortController();

        quoteAbortControllerRef.current =
          controller;

        setIsQuoting(true);
        setError(null);
        setQuote(null);
        quoteRef.current = null;

        removeSessionValue(
          CARD_ORDER_QUOTE_STORAGE_KEY,
        );

        try {
          const response =
            await fetch(
              "/api/banking/cards/order-physical/quote",
              {
                method: "POST",

                cache:
                  "no-store",

                credentials:
                  "same-origin",

                headers: {
                  Accept:
                    "application/json",

                  "Content-Type":
                    "application/json",
                },

                body:
                  JSON.stringify(
                    values,
                  ),

                signal:
                  controller.signal,
              },
            );

          const rawPayload =
            await readJsonResponse(
              response,
            );

          if (
            !isQuoteResponse(
              rawPayload,
            ) ||
            !response.ok ||
            rawPayload.success !==
              true
          ) {
            throw new Error(
              getResponseMessage(
                rawPayload,
                "The card order quote could not be created.",
              ),
            );
          }

          const createdQuote =
            rawPayload.quote;

          setQuote(
            createdQuote,
          );

          quoteRef.current =
            createdQuote;

          saveSessionValue(
            CARD_ORDER_QUOTE_STORAGE_KEY,
            createdQuote,
          );

          return createdQuote;
        } catch (quoteError) {
          if (
            quoteError instanceof
              DOMException &&
            quoteError.name ===
              "AbortError"
          ) {
            return null;
          }

          const message =
            quoteError instanceof
              Error
              ? quoteError.message
              : "The card order quote could not be created.";

          setError(message);

          return null;
        } finally {
          if (
            quoteAbortControllerRef.current ===
            controller
          ) {
            quoteAbortControllerRef.current =
              null;
          }

          quoteRequestInProgressRef.current =
            false;

          setIsQuoting(false);
        }
      },
      [],
    );

  const confirmOrder =
    useCallback(
      async (
        quoteToken?: string,
      ): Promise<PhysicalCardOrderResult | null> => {
        const token =
          quoteToken?.trim() ||
          quoteRef.current?.token?.trim() ||
          "";

        if (!token) {
          setError(
            "A valid card order quote is required.",
          );

          return null;
        }

        if (
          confirmationInProgressRef.current
        ) {
          return null;
        }

        confirmationInProgressRef.current =
          true;

        confirmationAbortControllerRef.current?.abort();

        const controller =
          new AbortController();

        confirmationAbortControllerRef.current =
          controller;

        setIsConfirming(true);
        setError(null);

        const idempotencyKey =
          createIdempotencyKey();

        try {
          const response =
            await fetch(
              "/api/banking/cards/order-physical/confirm",
              {
                method: "POST",

                cache:
                  "no-store",

                credentials:
                  "same-origin",

                headers: {
                  Accept:
                    "application/json",

                  "Content-Type":
                    "application/json",

                  "Idempotency-Key":
                    idempotencyKey,
                },

                body:
                  JSON.stringify({
                    quoteToken:
                      token,

                    idempotencyKey,
                  }),

                signal:
                  controller.signal,
              },
            );

          const rawPayload =
            await readJsonResponse(
              response,
            );

          if (
            !isConfirmResponse(
              rawPayload,
            ) ||
            !response.ok ||
            rawPayload.success !==
              true
          ) {
            throw new Error(
              getResponseMessage(
                rawPayload,
                "The physical card order could not be confirmed.",
              ),
            );
          }

          const confirmedOrder: PhysicalCardOrderResult =
            {
              ...rawPayload.order,

              duplicate:
                rawPayload.duplicate ??
                rawPayload.order
                  .duplicate ??
                false,
            };

          setOrder(
            confirmedOrder,
          );

          saveSessionValue(
            CARD_ORDER_RESULT_STORAGE_KEY,
            confirmedOrder,
          );

          /*
           * The confirmed request replaces the quote.
           * Do not reuse an already-confirmed quote.
           */
          setQuote(null);
          quoteRef.current = null;

          removeSessionValue(
            CARD_ORDER_QUOTE_STORAGE_KEY,
          );

          return confirmedOrder;
        } catch (orderError) {
          if (
            orderError instanceof
              DOMException &&
            orderError.name ===
              "AbortError"
          ) {
            return null;
          }

          const message =
            orderError instanceof
              Error
              ? orderError.message
              : "The physical card order could not be confirmed.";

          setError(message);

          return null;
        } finally {
          if (
            confirmationAbortControllerRef.current ===
            controller
          ) {
            confirmationAbortControllerRef.current =
              null;
          }

          confirmationInProgressRef.current =
            false;

          setIsConfirming(false);
        }
      },
      [],
    );

  const clearQuote =
    useCallback(() => {
      quoteAbortControllerRef.current?.abort();

      quoteAbortControllerRef.current =
        null;

      quoteRequestInProgressRef.current =
        false;

      setQuote(null);
      quoteRef.current = null;
      setIsQuoting(false);

      removeSessionValue(
        CARD_ORDER_QUOTE_STORAGE_KEY,
      );
    }, []);

  const clearOrder =
    useCallback(() => {
      confirmationAbortControllerRef.current?.abort();

      confirmationAbortControllerRef.current =
        null;

      confirmationInProgressRef.current =
        false;

      setOrder(null);
      setIsConfirming(false);

      removeSessionValue(
        CARD_ORDER_RESULT_STORAGE_KEY,
      );
    }, []);

  const clearError =
    useCallback(() => {
      setError(null);
    }, []);

  const reset =
    useCallback(() => {
      quoteAbortControllerRef.current?.abort();

      confirmationAbortControllerRef.current?.abort();

      quoteAbortControllerRef.current =
        null;

      confirmationAbortControllerRef.current =
        null;

      quoteRequestInProgressRef.current =
        false;

      confirmationInProgressRef.current =
        false;

      quoteRef.current =
        null;

      setQuote(null);
      setOrder(null);
      setError(null);
      setIsQuoting(false);
      setIsConfirming(false);

      removeSessionValue(
        CARD_ORDER_QUOTE_STORAGE_KEY,
      );

      removeSessionValue(
        CARD_ORDER_RESULT_STORAGE_KEY,
      );
    }, []);

  return {
    quote,
    order,
    isQuoting,
    isConfirming,
    error,
    createQuote,
    confirmOrder,
    clearQuote,
    clearOrder,
    clearError,
    reset,
  };
}

export default useCardOrder;