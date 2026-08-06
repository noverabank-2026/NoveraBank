"use client";

import {
  useCallback,
  useRef,
  useState,
} from "react";

import type {
  ChangeProfilePasswordInput,
  ChangeProfilePasswordResult,
  ProfileErrorResponse,
} from "@/lib/profile/types";

type ChangePasswordOptions = {
  onSuccess?: (
    result: ChangeProfilePasswordResult,
  ) => void | Promise<void>;
  onError?: (message: string) => void;
};

type UseChangePasswordResult = {
  changePassword: (
    input: ChangeProfilePasswordInput,
  ) => Promise<ChangeProfilePasswordResult | null>;
  submitting: boolean;
  success: boolean;
  error: string | null;
  result: ChangeProfilePasswordResult | null;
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

export function useChangePassword(
  options: ChangePasswordOptions = {},
): UseChangePasswordResult {
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] =
    useState<ChangeProfilePasswordResult | null>(null);

  const activeRequestRef = useRef(0);

  const changePassword = useCallback(
    async (
      input: ChangeProfilePasswordInput,
    ): Promise<ChangeProfilePasswordResult | null> => {
      const requestId = ++activeRequestRef.current;

      setSubmitting(true);
      setSuccess(false);
      setError(null);
      setResult(null);

      try {
        const response = await fetch("/api/profile/password", {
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
          | ChangeProfilePasswordResult
          | ProfileErrorResponse
          | null;

        if (!response.ok) {
          throw new Error(
            getErrorMessage(
              payload,
              "The password could not be changed.",
            ),
          );
        }

        if (!payload || payload.success !== true) {
          throw new Error(
            "The password change response is invalid.",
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
            : "The password could not be changed.";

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
    changePassword,
    submitting,
    success,
    error,
    result,
    reset,
  };
}

export default useChangePassword;
