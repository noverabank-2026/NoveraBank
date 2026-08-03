"use client";

import { useParams } from "next/navigation";

import LoanDetailsHeader from "@/components/loans/details/loan-details-header";
import ErrorState from "@/components/loans/error-state";
import LoadingState from "@/components/loans/loading-state";
import { useLoanPaymentHistory } from "@/hooks/loans/use-loan-payment-history";

export default function LoanPaymentsPage() {
  const params = useParams<{
    loanId: string;
  }>();

  const {
    payments,
    loading,
    error,
    refresh,
  } = useLoanPaymentHistory(
    params.loanId,
  );

  return (
    <>
      <LoanDetailsHeader
        title="Loan Payments"
        loanNumber={params.loanId}
        status={"ACTIVE"}
      />

      <div className="px-4 pb-8">
        {loading ? (
          <LoadingState
            showSummary={false}
          />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => {
              void refresh();
            }}
          />
        ) : payments.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
            No payments have been recorded for this loan.
          </p>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => (
              <article
                key={payment.id}
                className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm"
              >
                <p className="font-black text-slate-950">
                  {payment.amount}{" "}
                  {payment.currency}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {new Date(
                    payment.paidAt,
                  ).toLocaleString(
                    "en-US",
                  )}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
