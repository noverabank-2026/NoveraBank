"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

export type CardTransactionItem = {
  id: string;
  merchantName: string;
  description?: string | null;
  amount: string;
  formattedAmount: string;
  currency: string;
  status: string;
  createdAt: string;
  formattedDate: string;
};

type CardTransactionsResponse = {
  success?: boolean;
  transactions?: CardTransactionItem[];
  pagination?: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  message?: string;
};

type UseCardTransactionsOptions = Readonly<{
  cardId?: string;
  initialTransactions?: CardTransactionItem[];
  pageSize?: number;
  autoLoad?: boolean;
}>;

export function useCardTransactions({
  cardId,
  initialTransactions = [],
  pageSize = 20,
  autoLoad = false,
}: UseCardTransactionsOptions = {}) {
  const [transactions, setTransactions] =
    useState(initialTransactions);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] =
    useState(1);
  const [totalItems, setTotalItems] =
    useState(initialTransactions.length);
  const [isLoading, setIsLoading] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const endpoint = cardId
    ? `/api/banking/cards/${encodeURIComponent(
        cardId,
      )}/transactions`
    : "/api/banking/cards/transactions";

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
          (await response.json()) as CardTransactionsResponse;

        if (!response.ok) {
          throw new Error(
            payload.message ||
              "Card transactions could not be loaded.",
          );
        }

        setTransactions(
          payload.transactions ?? [],
        );
        setPage(
          payload.pagination?.page ??
            targetPage,
        );
        setTotalPages(
          payload.pagination?.totalPages ??
            1,
        );
        setTotalItems(
          payload.pagination?.totalItems ??
            payload.transactions?.length ??
            0,
        );
      } catch (transactionsError) {
        setError(
          transactionsError instanceof Error
            ? transactionsError.message
            : "Card transactions could not be loaded.",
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
      void loadPage(1);
    }
  }, [
    autoLoad,
    loadPage,
  ]);

  return {
    transactions,
    page,
    totalPages,
    totalItems,
    isLoading,
    error,
    loadPage,
    refresh: () => loadPage(page),
    loadNextPage: () =>
      page < totalPages
        ? loadPage(page + 1)
        : Promise.resolve(),
  };
}

export default useCardTransactions;
