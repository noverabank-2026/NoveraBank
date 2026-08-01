"use client";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

export type CardLimitsValues = {
  dailyPurchaseLimit: string;
  monthlyPurchaseLimit: string;
  dailyAtmLimit: string;
  monthlyAtmLimit: string;
  singleTransactionLimit: string;
  currency: string;
};

type CardLimitsResponse = {
  success?: boolean;
  limits?: CardLimitsValues;
  message?: string;
};

type UseCardLimitsOptions = Readonly<{
  cardId: string;
  initialLimits: CardLimitsValues;
}>;

function sanitizeMoneyValue(
  value: string,
): string {
  const normalized = value
    .replace(",", ".")
    .replace(/[^\d.]/g, "");

  const [
    whole = "",
    ...decimals
  ] = normalized.split(".");

  const decimalPart = decimals
    .join("")
    .slice(0, 2);

  if (!normalized.includes(".")) {
    return whole.slice(0, 12);
  }

  return `${whole.slice(
    0,
    12,
  )}.${decimalPart}`;
}

export function useCardLimits({
  cardId,
  initialLimits,
}: UseCardLimitsOptions) {
  const [limits, setLimits] =
    useState(initialLimits);
  const [savedLimits, setSavedLimits] =
    useState(initialLimits);
  const [isSaving, setIsSaving] =
    useState(false);
  const [error, setError] =
    useState<string | null>(null);

  const validationError = useMemo(() => {
    const numericEntries = Object.entries(
      limits,
    ).filter(
      ([key]) => key !== "currency",
    );

    for (const [key, value] of numericEntries) {
      const numericValue = Number(value);

      if (
        !Number.isFinite(numericValue) ||
        numericValue < 0
      ) {
        return `The ${key} value is invalid.`;
      }
    }

    if (
      Number(limits.dailyPurchaseLimit) >
      Number(limits.monthlyPurchaseLimit)
    ) {
      return "The daily purchase limit cannot exceed the monthly purchase limit.";
    }

    if (
      Number(limits.dailyAtmLimit) >
      Number(limits.monthlyAtmLimit)
    ) {
      return "The daily ATM limit cannot exceed the monthly ATM limit.";
    }

    return null;
  }, [limits]);

  const updateLimit = useCallback(
    (
      key: Exclude<
        keyof CardLimitsValues,
        "currency"
      >,
      value: string,
    ) => {
      setLimits((current) => ({
        ...current,
        [key]:
          sanitizeMoneyValue(value),
      }));
    },
    [],
  );

  const reset = useCallback(() => {
    setLimits(savedLimits);
    setError(null);
  }, [savedLimits]);

  const save = useCallback(async () => {
    if (
      !cardId ||
      isSaving ||
      validationError
    ) {
      return false;
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/banking/cards/${encodeURIComponent(
          cardId,
        )}/limits`,
        {
          method: "PATCH",
          cache: "no-store",
          credentials: "same-origin",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(limits),
        },
      );

      const payload =
        (await response.json()) as CardLimitsResponse;

      if (
        !response.ok ||
        !payload.limits
      ) {
        throw new Error(
          payload.message ||
            "Card limits could not be saved.",
        );
      }

      setLimits(payload.limits);
      setSavedLimits(payload.limits);

      return true;
    } catch (limitsError) {
      setError(
        limitsError instanceof Error
          ? limitsError.message
          : "Card limits could not be saved.",
      );

      return false;
    } finally {
      setIsSaving(false);
    }
  }, [
    cardId,
    isSaving,
    limits,
    validationError,
  ]);

  return {
    limits,
    isDirty:
      JSON.stringify(limits) !==
      JSON.stringify(savedLimits),
    validationError,
    isSaving,
    error,
    updateLimit,
    save,
    reset,
    clearError: () => setError(null),
  };
}

export default useCardLimits;
