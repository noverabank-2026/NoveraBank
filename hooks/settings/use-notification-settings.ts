"use client";

import {
  useCallback,
  useState,
} from "react";

/**
 * Notification preferences are intentionally not persisted yet.
 *
 * The current Prisma schema does not contain a notification-preference
 * model or confirmed notification-preference fields. This hook exposes
 * a stable unavailable state without calling a non-existent API or
 * inventing database fields.
 */
export default function useNotificationSettings() {
  const [error, setError] = useState<string | null>(
    null,
  );

  const loadNotificationSettings =
    useCallback(async () => {
      setError(
        "Notification preferences are not available yet.",
      );

      return null;
    }, []);

  const updateNotificationSettings =
    useCallback(async () => {
      setError(
        "Notification preferences are not available yet.",
      );

      return null;
    }, []);

  const reset = useCallback(() => {
    setError(null);
  }, []);

  return {
    settings: null,
    loading: false,
    submitting: false,
    available: false,
    success: false,
    error,
    loadNotificationSettings,
    updateNotificationSettings,
    reset,
  };
}
