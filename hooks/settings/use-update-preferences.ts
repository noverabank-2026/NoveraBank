"use client";

import {
  useCallback,
  useState,
} from "react";

import type {
  UpdateSettingsPreferencesInput,
  UpdateSettingsPreferencesResult,
} from "@/lib/settings/types";
import {
  updateSettingsPreferencesSchema,
} from "@/lib/settings/validation";

type SettingsApiErrorResponse = {
  success: false;
  message?: string;
  code?: string;
  fieldErrors?: Record<string, string[]>;
};

type UseUpdatePreferencesOptions = {
  onSuccess?: (
    result: UpdateSettingsPreferencesResult,
  ) => void | Promise<void>;
};

export default function useUpdatePreferences(
  options: UseUpdatePreferencesOptions = {},
) {
  const { onSuccess } = options;

  const [submitting, setSubmitting] =
    useState(false);
  const [result, setResult] =
    useState<UpdateSettingsPreferencesResult | null>(
      null,
    );
  const [error, setError] = useState<string | null>(
    null,
  );
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[]>
  >({});

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setFieldErrors({});
  }, []);

  const updatePreferences = useCallback(
    async (
      input: UpdateSettingsPreferencesInput,
    ): Promise<UpdateSettingsPreferencesResult | null> => {
      reset();

      const parsed =
        updateSettingsPreferencesSchema.safeParse(input);

      if (!parsed.success) {
        const flattened =
          parsed.error.flatten().fieldErrors;

        setFieldErrors(flattened);
        setError(
          "Please correct the highlighted preference fields.",
        );

        return null;
      }

      setSubmitting(true);

      try {
        const response = await fetch(
          "/api/settings/preferences",
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            credentials: "include",
            cache: "no-store",
            body: JSON.stringify(parsed.data),
          },
        );

        const payload = (await response
          .json()
          .catch(() => null)) as
          | UpdateSettingsPreferencesResult
          | SettingsApiErrorResponse
          | null;

        if (!response.ok) {
          if (
            payload &&
            payload.success === false &&
            payload.fieldErrors
          ) {
            setFieldErrors(payload.fieldErrors);
          }

          throw new Error(
            payload &&
              payload.success === false &&
              typeof payload.message === "string"
              ? payload.message
              : "Your preferences could not be updated.",
          );
        }

        if (!payload) {
          throw new Error(
            "The settings server returned an empty response.",
          );
        }

        if (payload.success === false) {
          if (payload.fieldErrors) {
            setFieldErrors(payload.fieldErrors);
          }

          throw new Error(
            payload.message ||
              "Your preferences could not be updated.",
          );
        }

        setResult(payload);
        await onSuccess?.(payload);

        return payload;
      } catch (caughtError) {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : "Your preferences could not be updated.";

        setError(message);
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [onSuccess, reset],
  );

  return {
    updatePreferences,
    submitting,
    result,
    success: result !== null,
    error,
    fieldErrors,
    reset,
  };
}
