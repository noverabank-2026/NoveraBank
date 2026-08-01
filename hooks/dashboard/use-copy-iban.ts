"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type CopyIbanStatus =
  | "idle"
  | "copied"
  | "error";

type UseCopyIbanOptions = {
  resetDelay?: number;
};

type UseCopyIbanResult = {
  status: CopyIbanStatus;
  copied: boolean;
  error: string | null;
  copyIban: (iban?: string | null) => Promise<boolean>;
  resetCopyState: () => void;
};

function normalizeIbanForClipboard(
  value: string,
): string {
  return value
    .normalize("NFKC")
    .replace(/\s+/g, "")
    .toUpperCase();
}

async function copyWithFallback(
  value: string,
): Promise<void> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard?.writeText
  ) {
    await navigator.clipboard.writeText(value);
    return;
  }

  if (typeof document === "undefined") {
    throw new Error(
      "Clipboard access is not available.",
    );
  }

  const textArea =
    document.createElement("textarea");

  textArea.value = value;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  textArea.style.pointerEvents = "none";

  document.body.appendChild(textArea);
  textArea.select();

  const copied =
    document.execCommand("copy");

  document.body.removeChild(textArea);

  if (!copied) {
    throw new Error(
      "The IBAN could not be copied.",
    );
  }
}

export function useCopyIban(
  options: UseCopyIbanOptions = {},
): UseCopyIbanResult {
  const {
    resetDelay = 1600,
  } = options;

  const [status, setStatus] =
    useState<CopyIbanStatus>("idle");
  const [error, setError] =
    useState<string | null>(null);

  const resetTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );

  const clearResetTimer = useCallback(() => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  const resetCopyState = useCallback(() => {
    clearResetTimer();
    setStatus("idle");
    setError(null);
  }, [clearResetTimer]);

  useEffect(() => {
    return () => {
      clearResetTimer();
    };
  }, [clearResetTimer]);

  const copyIban = useCallback(
    async (
      iban?: string | null,
    ): Promise<boolean> => {
      clearResetTimer();
      setError(null);

      if (!iban?.trim()) {
        setStatus("error");
        setError("No IBAN is available to copy.");
        return false;
      }

      try {
        await copyWithFallback(
          normalizeIbanForClipboard(iban),
        );

        setStatus("copied");

        resetTimerRef.current = setTimeout(() => {
          setStatus("idle");
          resetTimerRef.current = null;
        }, resetDelay);

        return true;
      } catch (copyError) {
        setStatus("error");
        setError(
          copyError instanceof Error
            ? copyError.message
            : "The IBAN could not be copied.",
        );

        resetTimerRef.current = setTimeout(() => {
          setStatus("idle");
          setError(null);
          resetTimerRef.current = null;
        }, resetDelay);

        return false;
      }
    },
    [
      clearResetTimer,
      resetDelay,
    ],
  );

  return {
    status,
    copied: status === "copied",
    error,
    copyIban,
    resetCopyState,
  };
}

export default useCopyIban;
