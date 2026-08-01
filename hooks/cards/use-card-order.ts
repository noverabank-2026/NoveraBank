"use client";

import {
  useCallback,
  useState,
} from "react";

import type {
  PhysicalCardOrderFormValues,
} from "@/hooks/cards/use-card-order-form";

export type PhysicalCardOrderQuote = {
  quoteId: string;
  productId: string;
  shippingMethodId: string;
  cardFee: string;
  shippingFee: string;
  taxAmount: string;
  totalAmount: string;
  currency: string;
  formattedTotalAmount: string;
  estimatedDelivery: string;
  expiresAt: string;
  token: string;
};

export type PhysicalCardOrderResult = {
  id: string;
  publicId: string;
  reference: string;
  status: string;
  createdAt: string;
};

type QuoteResponse = {
  success?: boolean;
  quote?: PhysicalCardOrderQuote;
  message?: string;
};

type ConfirmResponse = {
  success?: boolean;
  order?: PhysicalCardOrderResult;
  message?: string;
};

export function useCardOrder() {
  const [quote, setQuote] =
    useState<PhysicalCardOrderQuote | null>(
      null,
    );
  const [order, setOrder] =
    useState<PhysicalCardOrderResult | null>(
      null,
    );
  const [isQuoting, setIsQuoting] =
    useState(false);
  const [isConfirming, setIsConfirming] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const createQuote = useCallback(
    async (
      values: PhysicalCardOrderFormValues,
    ) => {
      if (isQuoting) {
        return null;
      }

      setIsQuoting(true);
      setError(null);
      setQuote(null);

      try {
        const response = await fetch(
          "/api/banking/cards/order-physical/quote",
          {
            method: "POST",
            cache: "no-store",
            credentials:
              "same-origin",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(values),
          },
        );

        const payload =
          (await response.json()) as QuoteResponse;

        if (
          !response.ok ||
          !payload.quote
        ) {
          throw new Error(
            payload.message ||
              "The card order quote could not be created.",
          );
        }

        setQuote(payload.quote);

        return payload.quote;
      } catch (quoteError) {
        setError(
          quoteError instanceof Error
            ? quoteError.message
            : "The card order quote could not be created.",
        );

        return null;
      } finally {
        setIsQuoting(false);
      }
    },
    [isQuoting],
  );

  const confirmOrder = useCallback(
    async (quoteToken?: string) => {
      const token =
        quoteToken ?? quote?.token;

      if (
        !token ||
        isConfirming
      ) {
        return null;
      }

      setIsConfirming(true);
      setError(null);

      const idempotencyKey =
        crypto.randomUUID();

      try {
        const response = await fetch(
          "/api/banking/cards/order-physical/confirm",
          {
            method: "POST",
            cache: "no-store",
            credentials:
              "same-origin",
            headers: {
              "Content-Type":
                "application/json",
              "Idempotency-Key":
                idempotencyKey,
            },
            body: JSON.stringify({
              quoteToken: token,
              idempotencyKey,
            }),
          },
        );

        const payload =
          (await response.json()) as ConfirmResponse;

        if (
          !response.ok ||
          !payload.order
        ) {
          throw new Error(
            payload.message ||
              "The physical card order could not be confirmed.",
          );
        }

        setOrder(payload.order);

        return payload.order;
      } catch (orderError) {
        setError(
          orderError instanceof Error
            ? orderError.message
            : "The physical card order could not be confirmed.",
        );

        return null;
      } finally {
        setIsConfirming(false);
      }
    },
    [
      isConfirming,
      quote?.token,
    ],
  );

  return {
    quote,
    order,
    isQuoting,
    isConfirming,
    error,
    createQuote,
    confirmOrder,
    clearQuote: () => setQuote(null),
    clearOrder: () => setOrder(null),
    clearError: () => setError(null),
  };
}

export default useCardOrder;
