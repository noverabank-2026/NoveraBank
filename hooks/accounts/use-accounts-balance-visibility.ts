"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

const DEFAULT_STORAGE_KEY =
  "novera.accounts.balance-visible";

type UseAccountsBalanceVisibilityOptions = Readonly<{
  initialVisible?: boolean;
  persist?: boolean;
  storageKey?: string;
}>;

type UseAccountsBalanceVisibilityResult = {
  isVisible: boolean;
  showBalances: () => void;
  hideBalances: () => void;
  toggleVisibility: () => void;
  setVisibility: (visible: boolean) => void;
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
    // Storage can be unavailable in private or restricted browser contexts.
  }

  return fallback;
}

export function useAccountsBalanceVisibility(
  options: UseAccountsBalanceVisibilityOptions = {},
): UseAccountsBalanceVisibilityResult {
  const {
    initialVisible = true,
    persist = true,
    storageKey = DEFAULT_STORAGE_KEY,
  } = options;

  const [isVisible, setIsVisible] =
    useState(initialVisible);

  useEffect(() => {
    if (!persist) {
      return;
    }

    setIsVisible(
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

  const setVisibility = useCallback(
    (visible: boolean) => {
      setIsVisible(visible);

      if (
        !persist ||
        typeof window === "undefined"
      ) {
        return;
      }

      try {
        window.localStorage.setItem(
          storageKey,
          String(visible),
        );
      } catch {
        // Persistence failure must never block the interface.
      }
    },
    [
      persist,
      storageKey,
    ],
  );

  const showBalances = useCallback(() => {
    setVisibility(true);
  }, [setVisibility]);

  const hideBalances = useCallback(() => {
    setVisibility(false);
  }, [setVisibility]);

  const toggleVisibility = useCallback(() => {
    setIsVisible((currentValue) => {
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
          // Persistence failure must never block the interface.
        }
      }

      return nextValue;
    });
  }, [
    persist,
    storageKey,
  ]);

  return {
    isVisible,
    showBalances,
    hideBalances,
    toggleVisibility,
    setVisibility,
  };
}

export default useAccountsBalanceVisibility;
