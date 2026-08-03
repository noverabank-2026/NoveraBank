"use client";

import { useSearchParams } from "next/navigation";
import {
  useMemo,
  useState,
} from "react";

import ErrorState from "@/components/loans/error-state";
import SubmitButton from "@/components/loans/forms/submit-button";
import LoansHeader from "@/components/loans/loans-header";
import { useLoanPayment } from "@/hooks/loans/use-loan-payment";

function createIdempotencyKey(): string {
  return `loan-payment-${crypto.randomUUID()}`;
}

export default function LoanPaymentPage() {
  const searchParams =
    useSearchParams();

  const initialLoanId =
    searchParams.get("loanId") ?? "";

  const [loanId, setLoanId] =
    useState(initialLoanId);
  const [accountId, setAccountId] =
    useState("");
  const [amount, setAmount] =
    useState("");

  const idempotencyKey = useMemo(
    createIdempotencyKey,
    [],
  );

  const {
    payment,
    makePayment,
    loading,
    error,
  } = useLoanPayment();

  async function handlePayment(): Promise<void> {
    const parsedAmount = Number(amount);

    if (
      !loanId.trim() ||
      !accountId.trim() ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0
    ) {
      return;
    }

    await makePayment({
      loanId: loanId.trim(),
      accountId: accountId.trim(),
      amount: parsedAmount,
      idempotencyKey,
    });
  }

  return (
    <>
      <LoansHeader
        title="Make a Payment"
        subtitle="Pay an active Novera loan from one of your accounts."
        showBackButton
      />

      <div className="space-y-5 px-4 pb-8">
        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-bold">
                Loan ID
              </span>
              <input
                value={loanId}
                onChange={(event) =>
                  setLoanId(
                    event.target.value,
                  )
                }
                className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4"
              />
            </label>

            <label className="block">
              <span className="text-sm font-bold">
                Source account ID
              </span>
              <input
                value={accountId}
                onChange={(event) =>
                  setAccountId(
                    event.target.value,
                  )
                }
                className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4"
              />
            </label>

            <label className="block">
              <span className="text-sm font-bold">
                Payment amount
              </span>
              <input
                value={amount}
                inputMode="decimal"
                onChange={(event) =>
                  setAmount(
                    event.target.value,
                  )
                }
                className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4"
              />
            </label>

            <SubmitButton
              type="button"
              label="Confirm Payment"
              loading={loading}
              disabled={
                !loanId.trim() ||
                !accountId.trim() ||
                !(Number(amount) > 0)
              }
              onClick={() => {
                void handlePayment();
              }}
            />
          </div>
        </section>

        {error ? (
          <ErrorState
            title="Payment unsuccessful"
            message={error}
          />
        ) : null}

        {payment ? (
          <section className="rounded-[24px] border border-emerald-200 bg-emerald-50 p-5">
            <h2 className="font-black text-emerald-900">
              Payment received
            </h2>
            <p className="mt-2 text-sm text-emerald-700">
              Transaction reference:{" "}
              {payment.transactionId}
            </p>
          </section>
        ) : null}
      </div>
    </>
  );
}
