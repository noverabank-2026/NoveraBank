"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  WithdrawalHistoryItem,
} from "@/lib/withdraw/types";

type UseWithdrawHistoryOptions = {
  initialLimit?: number;
  enabled?: boolean;
};

type WithdrawalHistoryApiResponse = {
  success?: boolean;
  withdrawals?: WithdrawalHistoryItem[];
  history?: {
    items?: WithdrawalHistoryItem[];
    nextCursor?: string | null;
  };
  message?: string;
};

export type UseWithdrawHistoryResult = {
  items: WithdrawalHistoryItem[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  nextCursor: string | null;
  hasMore: boolean;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  clearError: () => void;
};

function buildHistoryUrl({
  limit,
  cursor,
}: {
  limit: number;
  cursor?: string | null;
}): string {
  const searchParams = new URLSearchParams({
    limit: String(limit),
  });

  if (cursor) {
    searchParams.set("cursor", cursor);
  }

  return `/api/withdraw/history?${searchParams.toString()}`;
}

export function useWithdrawHistory({
  initialLimit = 20,
  enabled = true,
}: UseWithdrawHistoryOptions = {}): UseWithdrawHistoryResult {
  const [items, setItems] = useState<WithdrawalHistoryItem[]>([]);
  const [nextCursor, setNextCursor] =
    useState<string | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [loadingMore, setLoadingMore] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const abortControllerRef =
    useRef<AbortController | null>(null);

  const requestHistory = useCallback(
    async ({
      cursor,
      append,
    }: {
      cursor?: string | null;
      append: boolean;
    }): Promise<void> => {
      if (!enabled) {
        setLoading(false);
        return;
      }

      abortControllerRef.current?.abort();

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const response = await fetch(
          buildHistoryUrl({
            limit: initialLimit,
            cursor,
          }),
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          },
        );

        const payload = (await response
          .json()
          .catch(() => null)) as
          | WithdrawalHistoryApiResponse
          | null;

        if (!response.ok || !payload?.success) {
          throw new Error(
            payload?.message ||
              "Withdrawal history could not be loaded.",
          );
        }

        const nextItems =
          payload.history?.items ??
          payload.withdrawals ??
          [];

        const nextPageCursor =
          payload.history?.nextCursor ?? null;

        setItems((current) => {
          if (!append) {
            return nextItems;
          }

          const existingIds = new Set(
            current.map((item) => item.id),
          );

          return [
            ...current,
            ...nextItems.filter(
              (item) => !existingIds.has(item.id),
            ),
          ];
        });

        setNextCursor(nextPageCursor);
      } catch (requestError) {
        if (
          requestError instanceof DOMException &&
          requestError.name === "AbortError"
        ) {
          return;
        }

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Withdrawal history could not be loaded.",
        );
      } finally {
        if (
          abortControllerRef.current === controller
        ) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [enabled, initialLimit],
  );

  const refresh = useCallback(async (): Promise<void> => {
    await requestHistory({
      append: false,
      cursor: null,
    });
  }, [requestHistory]);

  const loadMore = useCallback(async (): Promise<void> => {
    if (!nextCursor || loading || loadingMore) {
      return;
    }

    await requestHistory({
      append: true,
      cursor: nextCursor,
    });
  }, [
    loading,
    loadingMore,
    nextCursor,
    requestHistory,
  ]);

  useEffect(() => {
    if (enabled) {
      void refresh();
    } else {
      setItems([]);
      setNextCursor(null);
      setLoading(false);
      setLoadingMore(false);
      setError(null);
    }

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [enabled, refresh]);

  return {
    items,
    loading,
    loadingMore,
    error,
    nextCursor,
    hasMore: Boolean(nextCursor),
    refresh,
    loadMore,
    clearError: () => setError(null),
  };
}
