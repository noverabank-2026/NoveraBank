"use client";

import {
  useCallback,
  useState,
} from "react";

type UseCardBalanceVisibilityOptions =
  Readonly<{
    initialVisible?: boolean;
  }>;

export function useCardBalanceVisibility({
  initialVisible = true,
}: UseCardBalanceVisibilityOptions = {}) {
  const [isVisible, setIsVisible] =
    useState(initialVisible);

  const show = useCallback(() => {
    setIsVisible(true);
  }, []);

  const hide = useCallback(() => {
    setIsVisible(false);
  }, []);

  const toggle = useCallback(() => {
    setIsVisible(
      (currentValue) => !currentValue,
    );
  }, []);

  return {
    isVisible,
    show,
    hide,
    toggle,
  };
}

export default useCardBalanceVisibility;
