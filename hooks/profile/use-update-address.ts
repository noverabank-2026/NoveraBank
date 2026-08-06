"use client";

import {
  useCallback,
  useRef,
  useState,
} from "react";

import type {
  ProfileErrorResponse,
  UpdateProfileAddressInput,
  UpdateProfileAddressResult,
} from "@/lib/profile/types";

type UpdateAddressOptions = {
  onSuccess?: (
    result: UpdateProfileAddressResult,
  ) => void | Promise<void>;
  onError?: (message: string) => void;
};

type UseUpdateAddressResult = {
  updateAddress: (
    input: UpdateProfileAddressInput,
  ) => Promise<UpdateProfileAddressResult | null>;
  submitting: boolean;
  success: boolean;
  error: string | null;
  result: UpdateProfileAddressResult | null;
  reset: () => void;
};

function getErrorMessage(
  payload: unknown,
  fallback: string,
): string {
  if (
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }

  return fallback;
}

export function useUpdateAddress(
  options: UpdateAddressOptions = {},
): UseUpdateAddressResult {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] =
    useState<UpdateProfileAddressResult | null>(null);

  const activeRequestRef = useRef(0);

  const updateAddress = useCallback(
    async (
      input: UpdateProfileAddressInput,
    ): Promise<UpdateProfileAddressResult | null> => {
      const requestId = ++activeRequestRef.current;

      setSubmitting(true);
      setSuccess(false);
      setError(null);
      setResult(null);

      try {
        const response = await fetch("/api/profile/address", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "include",
          cache: "no-store",
          body: JSON.stringify(input),
        });

        const payload = (await response.json().catch(() => null)) as
          | UpdateProfileAddressResult
          | ProfileErrorResponse
          | null;

        if (!response.ok) {
          throw new Error(
            getErrorMessage(
              payload,
              "The residential address could not be updated.",
            ),
          );
        }

        if (!payload || payload.success !== true) {
          throw new Error(
            "The address update response is invalid.",
          );
        }

        if (requestId === activeRequestRef.current) {
          setResult(payload);
          setSuccess(true);
        }

        await options.onSuccess?.(payload);

        return payload;
      } catch (caughtError) {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : "The residential address could not be updated.";

        if (requestId === activeRequestRef.current) {
          setError(message);
          setSuccess(false);
        }

        options.onError?.(message);

        return null;
      } finally {
        if (requestId === activeRequestRef.current) {
          setSubmitting(false);
        }
      }
    },
    [options],
  );

  const reset = useCallback(() => {
    activeRequestRef.current += 1;
    setSubmitting(false);
    setSuccess(false);
    setError(null);
    setResult(null);
  }, []);

  return {
    updateAddress,
    submitting,
    success,
    error,
    result,
    reset,
  };
}

export default useUpdateAddress;
