"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  TransferHistoryItemData,
} from "@/lib/transfers/types";

type TransferHistoryResponse = {
  success?: boolean;
  transfers?: TransferHistoryItemData[];
  pagination?: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  message?: string;
};

type UseTransferHistoryOptions = Readonly<{
  initialTransfers?: TransferHistoryItemData[];
  initialPage?: number;
  pageSize?: number;
  autoLoad?: boolean;
  endpoint?: string;
}>;

type UseTransferHistoryResult = {
  transfers: TransferHistoryItemData[];
  page: number;
  totalPages: number;
  totalItems: number;
  isLoading: boolean;
  error: string | null;
  loadPage: (
    page: number,
  ) => Promise<void>;
  refreshHistory: () => Promise<void>;
  loadNextPage: () => Promise<void>;
};

export function useTransferHistory(
  options: UseTransferHistoryOptions = {},
): UseTransferHistoryResult {
  const {
    initialTransfers = [],
    initialPage = 1,
    pageSize = 20,
    autoLoad = false,
    endpoint =
      "/api/banking/transfers",
  } = options;

  const [transfers, setTransfers] =
    useState(initialTransfers);
  const [page, setPage] =
    useState(initialPage);
  const [totalPages, setTotalPages] =
    useState(1);
  const [totalItems, setTotalItems] =
    useState(initialTransfers.length);
  const [isLoading, setIsLoading] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const loadPage = useCallback(
    async (targetPage: number) => {
      if (
        targetPage < 1 ||
        isLoading
      ) {
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `${endpoint}?page=${targetPage}&pageSize=${pageSize}`,
          {
            cache: "no-store",
            credentials:
              "same-origin",
          },
        );

        const payload =
          (await response.json()) as TransferHistoryResponse;

        if (!response.ok) {
          throw new Error(
            payload.message ||
              "Transfer history could not be loaded.",
          );
        }

        setTransfers(
          payload.transfers ?? [],
        );
        setPage(
          payload.pagination?.page ??
            targetPage,
        );
        setTotalPages(
          payload.pagination
            ?.totalPages ?? 1,
        );
        setTotalItems(
          payload.pagination
            ?.totalItems ??
            payload.transfers?.length ??
            0,
        );
      } catch (historyError) {
        setError(
          historyError instanceof Error
            ? historyError.message
            : "Transfer history could not be loaded.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [
      endpoint,
      isLoading,
      pageSize,
    ],
  );

  useEffect(() => {
    if (autoLoad) {
      void loadPage(initialPage);
    }
  }, [
    autoLoad,
    initialPage,
    loadPage,
  ]);

  const refreshHistory =
    useCallback(async () => {
      await loadPage(page);
    }, [
      loadPage,
      page,
    ]);

  const loadNextPage =
    useCallback(async () => {
      if (page >= totalPages) {
        return;
      }

      await loadPage(page + 1);
    }, [
      loadPage,
      page,
      totalPages,
    ]);

  return {
    transfers,
    page,
    totalPages,
    totalItems,
    isLoading,
    error,
    loadPage,
    refreshHistory,
    loadNextPage,
  };
}

export default useTransferHistory;
