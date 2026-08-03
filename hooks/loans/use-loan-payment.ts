"use client";

import { useCallback, useState } from "react";

import type {
  LoanPaymentInput,
  LoanPaymentResponse,
  LoanPaymentView,
} from "@/types/loan-payment";

type ResponsePayload = LoanPaymentResponse & {
  fieldErrors?: Record<string, string[] | undefined>;
};

export function useLoanPayment() {
  const [payment, setPayment] = useState<LoanPaymentView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  const makePayment = useCallback(
    async (
      input: LoanPaymentInput,
    ): Promise<LoanPaymentView | null> => {
      try {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        const response = await fetch(
          `/api/loans/${encodeURIComponent(input.loanId)}/payment`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              accountId: input.accountId,
              amount: input.amount,
              idempotencyKey: input.idempotencyKey,
            }),
          },
        );

        const payload = (await response.json().catch(() => null)) as
          | ResponsePayload
          | null;

        if (!response.ok || !payload?.success) {
          setFieldErrors(payload?.fieldErrors ?? {});
          throw new Error(
            payload?.message ||
              "The loan payment could not be completed.",
          );
        }

        const result = payload.payment ?? null;
        setPayment(result);
        return result;
      } catch (requestError) {
        setPayment(null);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The loan payment could not be completed.",
        );
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    payment,
    makePayment,
    loading,
    error,
    fieldErrors,
    reset: () => {
      setPayment(null);
      setError(null);
      setFieldErrors({});
    },
  };
}
