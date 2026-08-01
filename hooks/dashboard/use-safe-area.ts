"use client";

import {
  useEffect,
  useState,
} from "react";

type SafeAreaInsets = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

const EMPTY_INSETS: SafeAreaInsets = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

function readInset(
  variableName: string,
): number {
  if (typeof window === "undefined") {
    return 0;
  }

  const rootStyles =
    window.getComputedStyle(
      document.documentElement,
    );

  const rawValue =
    rootStyles
      .getPropertyValue(variableName)
      .trim();

  const parsedValue =
    Number.parseFloat(rawValue);

  return Number.isFinite(parsedValue)
    ? parsedValue
    : 0;
}

export function useSafeArea(): SafeAreaInsets {
  const [insets, setInsets] =
    useState<SafeAreaInsets>(EMPTY_INSETS);

  useEffect(() => {
    const updateInsets = () => {
      setInsets({
        top: readInset(
          "--safe-area-inset-top",
        ),
        right: readInset(
          "--safe-area-inset-right",
        ),
        bottom: readInset(
          "--safe-area-inset-bottom",
        ),
        left: readInset(
          "--safe-area-inset-left",
        ),
      });
    };

    updateInsets();

    window.addEventListener(
      "resize",
      updateInsets,
    );
    window.addEventListener(
      "orientationchange",
      updateInsets,
    );

    return () => {
      window.removeEventListener(
        "resize",
        updateInsets,
      );
      window.removeEventListener(
        "orientationchange",
        updateInsets,
      );
    };
  }, []);

  return insets;
}

export default useSafeArea;
