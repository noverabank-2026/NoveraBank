"use client";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

import {
  formatMoney,
} from "@/lib/transfers/formatters";

type UseTransferAmountOptions = Readonly<{
  currency: string;
  availableBalance: string;
  minimumAmount?: string;
  maximumAmount?: string | null;
  initialAmount?: string;
}>;

type UseTransferAmountResult = {
  amount: string;
  numericAmount: number;
  formattedAmount: string;
  error: string | null;
  isValid: boolean;
  setAmount: (value: string) => void;
  selectQuickAmount: (
    value: number,
  ) => void;
  clearAmount: () => void;
};

function sanitizeAmount(
  value: string,
): string {
  const normalized = value
    .replace(",", ".")
    .replace(/[^\d.]/g, "");

  const [
    wholePart = "",
    ...decimalParts
  ] = normalized.split(".");

  const decimalPart = decimalParts
    .join("")
    .slice(0, 2);

  if (!normalized.includes(".")) {
    return wholePart.slice(0, 12);
  }

  return `${wholePart.slice(
    0,
    12,
  )}.${decimalPart}`;
}

export function useTransferAmount({
  currency,
  availableBalance,
  minimumAmount = "0.01",
  maximumAmount = null,
  initialAmount = "",
}: UseTransferAmountOptions): UseTransferAmountResult {
  const [amount, setAmountState] =
    useState(initialAmount);

  const numericAmount = Number(
    amount || 0,
  );

  const error = useMemo(() => {
    if (!amount) {
      return null;
    }

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      return "Enter a valid transfer amount.";
    }

    if (
      numericAmount <
      Number(minimumAmount)
    ) {
      return `The minimum transfer amount is ${formatMoney(
        minimumAmount,
        currency,
      )}.`;
    }

    if (
      numericAmount >
      Number(availableBalance)
    ) {
      return "The amount exceeds your available balance.";
    }

    if (
      maximumAmount !== null &&
      numericAmount >
        Number(maximumAmount)
    ) {
      return `The amount exceeds your transfer limit of ${formatMoney(
        maximumAmount,
        currency,
      )}.`;
    }

    return null;
  }, [
    amount,
    availableBalance,
    currency,
    maximumAmount,
    minimumAmount,
    numericAmount,
  ]);

  const setAmount = useCallback(
    (value: string) => {
      setAmountState(
        sanitizeAmount(value),
      );
    },
    [],
  );

  const selectQuickAmount =
    useCallback((value: number) => {
      if (
        !Number.isFinite(value) ||
        value <= 0
      ) {
        return;
      }

      setAmountState(value.toFixed(2));
    }, []);

  const clearAmount =
    useCallback(() => {
      setAmountState("");
    }, []);

  return {
    amount,
    numericAmount,
    formattedAmount: formatMoney(
      numericAmount,
      currency,
    ),
    error,
    isValid:
      amount.length > 0 &&
      error === null &&
      numericAmount > 0,
    setAmount,
    selectQuickAmount,
    clearAmount,
  };
}

export default useTransferAmount;
