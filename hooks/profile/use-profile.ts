"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  ProfileErrorResponse,
  ProfileResponse,
} from "@/lib/profile/types";

type UseProfileOptions = {
  autoLoad?: boolean;
};

type UseProfileResult = {
  profile: ProfileResponse["profile"] | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  reload: () => Promise<ProfileResponse["profile"] | null>;
  clearError: () => void;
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

export function useProfile(
  options: UseProfileOptions = {},
): UseProfileResult {
  const { autoLoad = true } = options;

  const [profile, setProfile] =
    useState<ProfileResponse["profile"] | null>(null);
  const [loading, setLoading] = useState(autoLoad);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadProfile = useCallback(
    async (
      mode: "initial" | "refresh",
    ): Promise<ProfileResponse["profile"] | null> => {
      const requestId = ++requestIdRef.current;

      if (mode === "initial") {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError(null);

      try {
        const response = await fetch("/api/profile", {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
          credentials: "include",
        });

        const payload = (await response.json().catch(() => null)) as
          | ProfileResponse
          | ProfileErrorResponse
          | null;

        if (!response.ok) {
          throw new Error(
            getErrorMessage(
              payload,
              "The profile could not be loaded.",
            ),
          );
        }

        if (
          !payload ||
          payload.success !== true ||
          !("profile" in payload)
        ) {
          throw new Error(
            "The profile response is invalid.",
          );
        }

        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          setProfile(payload.profile);
        }

        return payload.profile;
      } catch (caughtError) {
        const message =
          caughtError instanceof Error
            ? caughtError.message
            : "The profile could not be loaded.";

        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          setError(message);
        }

        return null;
      } finally {
        if (
          mountedRef.current &&
          requestId === requestIdRef.current
        ) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (!autoLoad) {
      setLoading(false);
      return;
    }

    void loadProfile("initial");
  }, [autoLoad, loadProfile]);

  const reload = useCallback(
    () => loadProfile("refresh"),
    [loadProfile],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    profile,
    loading,
    refreshing,
    error,
    reload,
    clearError,
  };
}

export default useProfile;
