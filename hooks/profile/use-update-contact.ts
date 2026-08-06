"use client";

import {
  useCallback,
  useRef,
  useState,
} from "react";

import type {
  ProfileErrorResponse,
  UpdateProfileContactInput,
  UpdateProfileContactResult,
} from "@/lib/profile/types";

type UpdateContactOptions = {
  onSuccess?: (
    result: UpdateProfileContactResult,
  ) => void | Promise<void>;
  onError?: (message: string) => void;
};

type UseUpdateContactResult = {
  updateContact: (
    input: UpdateProfileContactInput,
  ) => Promise<UpdateProfileContactResult | null>;
  submitting: boolean;
  success: boolean;
  error: string | null;
  result: UpdateProfileContactResult | null;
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

export function useUpdateContact(
  options: UpdateContactOptions = {},
): UseUpdateContactResult {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] =
    useState<UpdateProfileContactResult | null>(null);

  const activeRequestRef = useRef(0);

  const updateContact = useCallback(
    async (
      input: UpdateProfileContactInput,
    ): Promise<UpdateProfileContactResult | null> => {
      const requestId = ++activeRequestRef.current;

      setSubmitting(true);
      setSuccess(false);
      setError(null);
      setResult(null);

      try {
        const response = await fetch("/api/profile/contact", {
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
          | UpdateProfileContactResult
          | ProfileErrorResponse
          | null;

        if (!response.ok) {
          throw new Error(
            getErrorMessage(
              payload,
              "The contact information could not be updated.",
            ),
          );
        }

        if (!payload || payload.success !== true) {
          throw new Error(
            "The contact update response is invalid.",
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
            : "The contact information could not be updated.";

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
    updateContact,
    submitting,
    success,
    error,
    result,
    reset,
  };
}

export default useUpdateContact;
