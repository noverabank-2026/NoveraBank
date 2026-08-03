import Link from "next/link";

import type { LoanScheduleItem } from "@/types/loan-schedule";

type PaymentScheduleProps = {
  loanId: string;
  installments: LoanScheduleItem[];
  currency: string;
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

export default function PaymentSchedule({
  loanId,
  installments,
  currency,
  maxItems = 3,
}: PaymentScheduleProps) {
  const visibleInstallments =
    installments.slice(0, maxItems);

  return (
    <section
      aria-labelledby="payment-schedule-title"
      className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2
            id="payment-schedule-title"
            className="text-base font-black text-slate-950"
          >
            Payment Schedule
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Upcoming and completed installments.
          </p>
        </div>

        <Link
          href={`/loans/${encodeURIComponent(
            loanId,
          )}/schedule`}
          className="text-sm font-black text-violet-700 hover:underline"
        >
          View All
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {visibleInstallments.length === 0 ? (
          <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
            No payment schedule is available.
          </p>
        ) : (
          visibleInstallments.map(
            (installment) => (
              <article
                key={installment.id}
                className="rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-black text-slate-950">
                      Installment{" "}
                      {installment.installmentNumber}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(
                        installment.dueDate,
                      )}
                    </p>
                  </div>

                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                    {installment.status
                      .toLowerCase()
                      .replaceAll("_", " ")}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    Total due
                  </span>

                  <span className="text-sm font-black text-slate-950">
                    {formatMoney(
                      installment.totalDue,
                      currency,
                    )}
                  </span>
                </div>
              </article>
            ),
          )
        )}
      </div>
    </section>
  );
}
