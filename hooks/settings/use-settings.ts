"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  SettingsResponse,
} from "@/lib/settings/types";

type SettingsApiErrorResponse = {
  success: false;
  message?: string;
  code?: string;
  fieldErrors?: Record<string, string[]>;
};

type UseSettingsOptions = {
  autoLoad?: boolean;
};

export default function useSettings(
  options: UseSettingsOptions = {},
) {
  const { autoLoad = true } = options;

  const [settings, setSettings] = useState<
    SettingsResponse["settings"] | null
  >(null);
  const [loading, setLoading] = useState(autoLoad);
  const [refreshing, setRefreshing] =
    useState(false);
  const [error, setError] = useState<string | null>(
    null,
  );

  const loadSettings = useCallback(
    async (silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        const response = await fetch("/api/settings", {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          credentials: "include",
          cache: "no-store",
        });

        const payload = (await response
          .json()
          .catch(() => null)) as
          | SettingsResponse
          | SettingsApiErrorResponse
          | null;

        if (!response.ok) {
          throw new Error(
            payload &&
              payload.success === false &&
              typeof payload.message === "string"
              ? payload.message
              : "The settings could not be loaded.",
          );
        }

        if (!payload) {
          throw new Error(
            "The settings server returned an empty response.",
          );
        }

        if (payload.success === false) {
          throw new Error(
            payload.message ||
              "The settings could not be loaded.",
          );
        }

        setSettings(payload.settings);

        return payload.settings;
      } catch (caughtError) {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : "The settings could not be loaded.";

        setError(message);
        return null;
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  const reload = useCallback(
    () => loadSettings(true),
    [loadSettings],
  );

  const updateLocalPreferences = useCallback(
    (
      preferences: SettingsResponse["settings"]["preferences"],
    ) => {
      setSettings((current) =>
        current
          ? {
              ...current,
              preferences,
            }
          : current,
      );
    },
    [],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  useEffect(() => {
    if (autoLoad) {
      void loadSettings();
    }
  }, [autoLoad, loadSettings]);

  return {
    settings,
    profile: settings?.profile ?? null,
    preferences: settings?.preferences ?? null,
    loading,
    refreshing,
    error,
    reload,
    loadSettings,
    updateLocalPreferences,
    clearError,
  };
}
