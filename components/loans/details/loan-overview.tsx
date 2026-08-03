import {
  CalendarDays,
  CircleDollarSign,
  Percent,
  TimerReset,
} from "lucide-react";

import InterestRate from "@/components/loans/interest-rate";
import NextPayment from "@/components/loans/next-payment";
import OutstandingBalance from "@/components/loans/outstanding-balance";
import type { LoanDetails } from "@/types/loan";

type LoanOverviewProps = {
  loan: LoanDetails;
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
  value: string | null,
): string {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }).format(date);
}

export default function LoanOverview({
  loan,
}: LoanOverviewProps) {
  const secondaryItems = [
    {
      label: "Total repayable",
      value: formatMoney(
        loan.totalRepayable,
        loan.currency,
      ),
      icon: CircleDollarSign,
    },
    {
      label: "Loan term",
      value: `${loan.termMonths} months`,
      icon: TimerReset,
    },
    {
      label: "Disbursed",
      value: formatDate(loan.disbursedAt),
      icon: CalendarDays,
    },
    {
      label: "Maturity date",
      value: formatDate(loan.maturityDate),
      icon: Percent,
    },
  ];

  return (
    <section className="space-y-4">
      <OutstandingBalance
        outstandingPrincipal={loan.outstandingPrincipal}
        principalAmount={loan.principalAmount}
        currency={loan.currency}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <InterestRate
          annualInterestRate={loan.annualInterestRate}
          annualPercentageRate={loan.annualPercentageRate}
          compact
        />

        <NextPayment
          installmentAmount={loan.installmentAmount}
          currency={loan.currency}
          nextPaymentDate={loan.nextPaymentDate}
          loanId={loan.publicId}
          compact
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {secondaryItems.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <Icon className="size-4" aria-hidden="true" />
              </span>

              <p className="mt-3 text-xs font-semibold text-slate-500">
                {item.label}
              </p>

              <p className="mt-1 text-sm font-black text-slate-950">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
