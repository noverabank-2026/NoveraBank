"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  NoveraRecipient,
} from "@/lib/transfers/types";

type RecipientSearchResponse = {
  success?: boolean;
  recipients?: NoveraRecipient[];
  message?: string;
};

type UseRecipientSearchOptions = Readonly<{
  minimumLength?: number;
  debounceMs?: number;
  endpoint?: string;
}>;

type UseRecipientSearchResult = {
  query: string;
  results: NoveraRecipient[];
  selectedRecipient: NoveraRecipient | null;
  isSearching: boolean;
  error: string | null;
  setQuery: (value: string) => void;
  selectRecipient: (
    recipient: NoveraRecipient,
  ) => void;
  clearSelection: () => void;
  clearSearch: () => void;
  retrySearch: () => void;
};

export function useRecipientSearch(
  options: UseRecipientSearchOptions = {},
): UseRecipientSearchResult {
  const {
    minimumLength = 3,
    debounceMs = 350,
    endpoint =
      "/api/banking/transfers/recipient-search",
  } = options;

  const [query, setQuery] =
    useState("");
  const [results, setResults] = useState<
    NoveraRecipient[]
  >([]);
  const [
    selectedRecipient,
    setSelectedRecipient,
  ] = useState<NoveraRecipient | null>(null);
  const [isSearching, setIsSearching] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);
  const [retryKey, setRetryKey] =
    useState(0);

  const activeController =
    useRef<AbortController | null>(null);

  useEffect(() => {
    const normalizedQuery = query.trim();

    activeController.current?.abort();

    if (
      normalizedQuery.length <
      minimumLength
    ) {
      setResults([]);
      setError(null);
      setIsSearching(false);
      return;
    }

    const controller =
      new AbortController();

    activeController.current =
      controller;

    const timeout = window.setTimeout(
      async () => {
        setIsSearching(true);
        setError(null);

        try {
          const response = await fetch(
            `${endpoint}?q=${encodeURIComponent(
              normalizedQuery,
            )}`,
            {
              cache: "no-store",
              credentials: "same-origin",
              signal: controller.signal,
            },
          );

          const payload =
            (await response.json()) as RecipientSearchResponse;

          if (!response.ok) {
            throw new Error(
              payload.message ||
                "Recipient search failed.",
            );
          }

          setResults(
            payload.recipients ?? [],
          );
        } catch (searchError) {
          if (controller.signal.aborted) {
            return;
          }

          setResults([]);
          setError(
            searchError instanceof Error
              ? searchError.message
              : "Recipient search failed.",
          );
        } finally {
          if (
            !controller.signal.aborted
          ) {
            setIsSearching(false);
          }
        }
      },
      debounceMs,
    );

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [
    debounceMs,
    endpoint,
    minimumLength,
    query,
    retryKey,
  ]);

  const selectRecipient = useCallback(
    (recipient: NoveraRecipient) => {
      setSelectedRecipient(recipient);
      setResults([]);
      setError(null);
    },
    [],
  );

  const clearSelection = useCallback(
    () => {
      setSelectedRecipient(null);
    },
    [],
  );

  const clearSearch = useCallback(() => {
    activeController.current?.abort();
    setQuery("");
    setResults([]);
    setError(null);
    setIsSearching(false);
  }, []);

  const retrySearch = useCallback(() => {
    setRetryKey(
      (currentValue) =>
        currentValue + 1,
    );
  }, []);

  return {
    query,
    results,
    selectedRecipient,
    isSearching,
    error,
    setQuery,
    selectRecipient,
    clearSelection,
    clearSearch,
    retrySearch,
  };
}

export default useRecipientSearch;
