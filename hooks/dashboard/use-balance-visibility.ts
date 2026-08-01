"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

const DEFAULT_STORAGE_KEY =
  "novera.dashboard.balance-visible";

type UseBalanceVisibilityOptions = {
  initialVisible?: boolean;
  persist?: boolean;
  storageKey?: string;
};

type UseBalanceVisibilityResult = {
  isBalanceVisible: boolean;
  showBalance: () => void;
  hideBalance: () => void;
  toggleBalanceVisibility: () => void;
  setBalanceVisibility: (visible: boolean) => void;
};

function readStoredVisibility(
  storageKey: string,
  fallback: boolean,
): boolean {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const storedValue =
      window.localStorage.getItem(storageKey);

    if (storedValue === "true") {
      return true;
    }

    if (storedValue === "false") {
      return false;
    }
  } catch {
    // Local storage can be unavailable in private or restricted contexts.
  }

  return fallback;
}

export function useBalanceVisibility(
  options: UseBalanceVisibilityOptions = {},
): UseBalanceVisibilityResult {
  const {
    initialVisible = true,
    persist = true,
    storageKey = DEFAULT_STORAGE_KEY,
  } = options;

  const [isBalanceVisible, setIsBalanceVisible] =
    useState(initialVisible);

  useEffect(() => {
    if (!persist) {
      return;
    }

    setIsBalanceVisible(
      readStoredVisibility(
        storageKey,
        initialVisible,
      ),
    );
  }, [
    initialVisible,
    persist,
    storageKey,
  ]);

  const setBalanceVisibility = useCallback(
    (visible: boolean) => {
      setIsBalanceVisible(visible);

      if (!persist || typeof window === "undefined") {
        return;
      }

      try {
        window.localStorage.setItem(
          storageKey,
          String(visible),
        );
      } catch {
        // Persistence failure must not block the dashboard interaction.
      }
    },
    [persist, storageKey],
  );

  const showBalance = useCallback(() => {
    setBalanceVisibility(true);
  }, [setBalanceVisibility]);

  const hideBalance = useCallback(() => {
    setBalanceVisibility(false);
  }, [setBalanceVisibility]);

  const toggleBalanceVisibility = useCallback(() => {
    setIsBalanceVisible((currentValue) => {
      const nextValue = !currentValue;

      if (
        persist &&
        typeof window !== "undefined"
      ) {
        try {
          window.localStorage.setItem(
            storageKey,
            String(nextValue),
          );
        } catch {
          // Persistence failure must not block the dashboard interaction.
        }
      }

      return nextValue;
    });
  }, [persist, storageKey]);

  return {
    isBalanceVisible,
    showBalance,
    hideBalance,
    toggleBalanceVisibility,
    setBalanceVisibility,
  };
}

export default useBalanceVisibility;
