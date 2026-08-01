"use client";

import {
  useCallback,
  useState,
  useTransition,
} from "react";
import {
  useRouter,
} from "next/navigation";

type UseDashboardRefreshOptions = {
  onBeforeRefresh?: () =>
    | void
    | Promise<void>;
  onAfterRefresh?: () =>
    | void
    | Promise<void>;
  onError?: (
    error: unknown,
  ) => void;
};

type UseDashboardRefreshResult = {
  isRefreshing: boolean;
  refreshError: string | null;
  refreshDashboard: () => Promise<void>;
  clearRefreshError: () => void;
};

export function useDashboardRefresh(
  options: UseDashboardRefreshOptions = {},
): UseDashboardRefreshResult {
  const router = useRouter();
  const [
    isPending,
    startTransition,
  ] = useTransition();

  const [
    isPreparing,
    setIsPreparing,
  ] = useState(false);

  const [
    refreshError,
    setRefreshError,
  ] = useState<string | null>(null);

  const clearRefreshError =
    useCallback(() => {
      setRefreshError(null);
    }, []);

  const refreshDashboard =
    useCallback(async () => {
      if (isPending || isPreparing) {
        return;
      }

      setRefreshError(null);
      setIsPreparing(true);

      try {
        await options.onBeforeRefresh?.();

        await new Promise<void>((resolve) => {
          startTransition(() => {
            router.refresh();
            resolve();
          });
        });

        await options.onAfterRefresh?.();
      } catch (error) {
        options.onError?.(error);

        setRefreshError(
          error instanceof Error
            ? error.message
            : "The dashboard could not be refreshed.",
        );
      } finally {
        setIsPreparing(false);
      }
    }, [
      isPending,
      isPreparing,
      options,
      router,
    ]);

  return {
    isRefreshing:
      isPending || isPreparing,
    refreshError,
    refreshDashboard,
    clearRefreshError,
  };
}

export default useDashboardRefresh;
