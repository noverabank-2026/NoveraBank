"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  formatIban,
  normalizeIban,
} from "@/lib/transfers/formatters";
import type {
  ResolvedIbanRecipient,
} from "@/lib/transfers/types";

type ResolveIbanResponse = {
  success?: boolean;
  recipient?: ResolvedIbanRecipient;
  message?: string;
};

type UseIbanRecipientOptions = Readonly<{
  debounceMs?: number;
  endpoint?: string;
}>;

type UseIbanRecipientResult = {
  iban: string;
  normalizedIban: string;
  recipient: ResolvedIbanRecipient | null;
  isResolving: boolean;
  error: string | null;
  setIban: (value: string) => void;
  clearIban: () => void;
  clearRecipient: () => void;
  retryResolution: () => void;
};

export function useIbanRecipient(
  options: UseIbanRecipientOptions = {},
): UseIbanRecipientResult {
  const {
    debounceMs = 450,
    endpoint =
      "/api/banking/transfers/resolve-iban",
  } = options;

  const [iban, setIbanState] =
    useState("");
  const [recipient, setRecipient] =
    useState<ResolvedIbanRecipient | null>(
      null,
    );
  const [isResolving, setIsResolving] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);
  const [retryKey, setRetryKey] =
    useState(0);

  const activeController =
    useRef<AbortController | null>(null);

  const normalizedIban =
    normalizeIban(iban);

  useEffect(() => {
    activeController.current?.abort();

    if (normalizedIban.length < 15) {
      setRecipient(null);
      setError(null);
      setIsResolving(false);
      return;
    }

    const controller =
      new AbortController();

    activeController.current =
      controller;

    const timeout = window.setTimeout(
      async () => {
        setIsResolving(true);
        setError(null);

        try {
          const response = await fetch(
            endpoint,
            {
              method: "POST",
              cache: "no-store",
              credentials:
                "same-origin",
              signal: controller.signal,
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                iban: normalizedIban,
              }),
            },
          );

          const payload =
            (await response.json()) as ResolveIbanResponse;

          if (
            !response.ok ||
            !payload.recipient
          ) {
            throw new Error(
              payload.message ||
                "This IBAN could not be resolved.",
            );
          }

          setRecipient(
            payload.recipient,
          );
        } catch (resolveError) {
          if (controller.signal.aborted) {
            return;
          }

          setRecipient(null);
          setError(
            resolveError instanceof Error
              ? resolveError.message
              : "This IBAN could not be resolved.",
          );
        } finally {
          if (
            !controller.signal.aborted
          ) {
            setIsResolving(false);
          }
        }
      },
      debounceMs,
    );

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [
    debounceMs,
    endpoint,
    normalizedIban,
    retryKey,
  ]);

  const setIban = useCallback(
    (value: string) => {
      setIbanState(
        formatIban(
          value
            .replace(
              /[^a-zA-Z0-9]/g,
              "",
            )
            .slice(0, 34),
        ),
      );
      setRecipient(null);
      setError(null);
    },
    [],
  );

  const clearIban = useCallback(() => {
    activeController.current?.abort();
    setIbanState("");
    setRecipient(null);
    setError(null);
    setIsResolving(false);
  }, []);

  const clearRecipient =
    useCallback(() => {
      setRecipient(null);
    }, []);

  const retryResolution =
    useCallback(() => {
      setRetryKey(
        (currentValue) =>
          currentValue + 1,
      );
    }, []);

  return {
    iban,
    normalizedIban,
    recipient,
    isResolving,
    error,
    setIban,
    clearIban,
    clearRecipient,
    retryResolution,
  };
}

export default useIbanRecipient;
