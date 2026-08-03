import Link from "next/link";

import type { LoanPaymentView } from "@/types/loan-payment";

type PaymentHistoryProps = {
  loanId: string;
  payments: LoanPaymentView[];
  maxItems?: number;
};

function formatMoney(
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(
  value: string,
): string {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Invalid date"
    : new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }).format(date);
}

export default function PaymentHistory({
  loanId,
  payments,
  maxItems = 3,
}: PaymentHistoryProps) {
  const visiblePayments =
    payments.slice(0, maxItems);

  return (
    <section
      aria-labelledby="payment-history-title"
      className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2
            id="payment-history-title"
            className="text-base font-black text-slate-950"
          >
            Payment History
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review completed repayments.
          </p>
        </div>

        <Link
          href={`/loans/${encodeURIComponent(
            loanId,
          )}/payments`}
          className="text-sm font-black text-violet-700 hover:underline"
        >
          View All
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {visiblePayments.length === 0 ? (
          <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
            No loan payments have been recorded.
          </p>
        ) : (
          visiblePayments.map(
            (payment) => (
              <article
                key={payment.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-slate-950">
                    Loan payment
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(payment.paidAt)}
                  </p>
                </div>

                <p className="shrink-0 text-sm font-black text-emerald-700">
                  {formatMoney(
                    payment.amount,
                    payment.currency,
                  )}
                </p>
              </article>
            ),
          )
        )}
      </div>
    </section>
  );
}
