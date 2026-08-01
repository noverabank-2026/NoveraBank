"use client";

import {
  useCallback,
  useState,
  useTransition,
} from "react";
import {
  useRouter,
} from "next/navigation";

type UseAccountsRefreshOptions = Readonly<{
  onBeforeRefresh?: () =>
    | void
    | Promise<void>;
  onAfterRefresh?: () =>
    | void
    | Promise<void>;
  onError?: (
    error: unknown,
  ) => void;
}>;

type UseAccountsRefreshResult = {
  isRefreshing: boolean;
  error: string | null;
  refreshAccounts: () => Promise<void>;
  clearError: () => void;
};

export function useAccountsRefresh(
  options: UseAccountsRefreshOptions = {},
): UseAccountsRefreshResult {
  const router = useRouter();

  const [
    isPending,
    startTransition,
  ] = useTransition();

  const [
    isPreparing,
    setIsPreparing,
  ] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const refreshAccounts =
    useCallback(async () => {
      if (isPending || isPreparing) {
        return;
      }

      setError(null);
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
      } catch (refreshError) {
        options.onError?.(refreshError);

        setError(
          refreshError instanceof Error
            ? refreshError.message
            : "The accounts page could not be refreshed.",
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
    error,
    refreshAccounts,
    clearError,
  };
}

export default useAccountsRefresh;
