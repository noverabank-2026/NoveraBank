"use client";

import ErrorState from "@/components/loans/error-state";
import LoansHeader from "@/components/loans/loans-header";
import LoadingState from "@/components/loans/loading-state";
import { useLoanPaymentHistory } from "@/hooks/loans/use-loan-payment-history";

function formatMoney(
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

export default function LoanPaymentHistoryPage() {
  const {
    payments,
    loading,
    error,
    refresh,
  } = useLoanPaymentHistory();

  return (
    <>
      <LoansHeader
        title="Payment History"
        subtitle="Review your completed loan payments."
        showBackButton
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
            No loan payments have been recorded.
          </p>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => (
              <article
                key={payment.id}
                className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex justify-between gap-4">
                  <div>
                    <p className="font-black text-slate-950">
                      Loan payment
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(
                        payment.paidAt,
                      ).toLocaleString(
                        "en-US",
                      )}
                    </p>
                  </div>

                  <p className="font-black text-emerald-700">
                    {formatMoney(
                      payment.amount,
                      payment.currency,
                    )}
                  </p>
                </div>

                <p className="mt-3 break-all text-xs text-slate-400">
                  {payment.transactionId}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
