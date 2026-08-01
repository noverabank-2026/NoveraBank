"use client";

import {
  useCallback,
  useRef,
  useState,
} from "react";

import type {
  TransferConfirmationResult,
} from "@/lib/transfers/types";

type ConfirmTransferInput = {
  quoteToken: string;
  confirmationCode?: string;
  idempotencyKey?: string;
};

type TransferConfirmationResponse = {
  success?: boolean;
  transfer?: TransferConfirmationResult;
  message?: string;
};

type UseTransferConfirmationOptions =
  Readonly<{
    endpoint?: string;
  }>;

type UseTransferConfirmationResult = {
  transfer: TransferConfirmationResult | null;
  isConfirming: boolean;
  error: string | null;
  confirmTransfer: (
    input: ConfirmTransferInput,
  ) => Promise<TransferConfirmationResult | null>;
  clearResult: () => void;
  clearError: () => void;
};

export function useTransferConfirmation(
  options: UseTransferConfirmationOptions = {},
): UseTransferConfirmationResult {
  const {
    endpoint =
      "/api/banking/transfers/confirm",
  } = options;

  const [transfer, setTransfer] =
    useState<TransferConfirmationResult | null>(
      null,
    );
  const [isConfirming, setIsConfirming] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const activeRequest =
    useRef(false);

  const confirmTransfer = useCallback(
    async (
      input: ConfirmTransferInput,
    ): Promise<TransferConfirmationResult | null> => {
      if (
        activeRequest.current ||
        isConfirming
      ) {
        return null;
      }

      activeRequest.current = true;
      setIsConfirming(true);
      setError(null);

      const idempotencyKey =
        input.idempotencyKey ??
        crypto.randomUUID();

      try {
        const response = await fetch(
          endpoint,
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
              quoteToken:
                input.quoteToken,
              confirmationCode:
                input.confirmationCode,
              idempotencyKey,
            }),
          },
        );

        const payload =
          (await response.json()) as TransferConfirmationResponse;

        if (
          !response.ok ||
          !payload.transfer
        ) {
          throw new Error(
            payload.message ||
              "The transfer could not be confirmed.",
          );
        }

        setTransfer(payload.transfer);

        return payload.transfer;
      } catch (confirmationError) {
        setError(
          confirmationError instanceof Error
            ? confirmationError.message
            : "The transfer could not be confirmed.",
        );

        return null;
      } finally {
        activeRequest.current = false;
        setIsConfirming(false);
      }
    },
    [
      endpoint,
      isConfirming,
    ],
  );

  const clearResult = useCallback(() => {
    setTransfer(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    transfer,
    isConfirming,
    error,
    confirmTransfer,
    clearResult,
    clearError,
  };
}

export default useTransferConfirmation;
