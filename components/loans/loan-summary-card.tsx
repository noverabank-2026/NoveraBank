"use client";

import {
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  Percent,
  WalletCards,
} from "lucide-react";
import Link from "next/link";

import type {
  LoanDashboardSummary,
} from "@/types/loan";

type LoanSummaryCardProps = {
  summary: LoanDashboardSummary;
  paymentHref?: string;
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
    return "No payment scheduled";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "No payment scheduled";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}

export default function LoanSummaryCard({
  summary,
  paymentHref = "/loans/payment",
}: LoanSummaryCardProps) {
  return (
    <section
      aria-labelledby="loan-summary-title"
      className="overflow-hidden rounded-[28px] bg-gradient-to-br from-violet-700 via-indigo-700 to-slate-950 p-5 text-white shadow-xl shadow-violet-200/60"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p
            id="loan-summary-title"
            className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200"
          >
            Total loan balance
          </p>

          <p className="mt-2 text-3xl font-black tracking-tight">
            {formatMoney(
              summary.totalLoanBalance,
              summary.currency,
            )}
          </p>
        </div>

        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white ring-1 ring-inset ring-white/15">
          <WalletCards
            className="size-6"
            aria-hidden="true"
          />
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/10 p-3 ring-1 ring-inset ring-white/10">
          <div className="flex items-center gap-2 text-violet-100">
            <CircleDollarSign
              className="size-4"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold">
              Active loans
            </span>
          </div>

          <p className="mt-2 text-lg font-black">
            {summary.activeLoans}
          </p>
        </div>

        <div className="rounded-2xl bg-white/10 p-3 ring-1 ring-inset ring-white/10">
          <div className="flex items-center gap-2 text-violet-100">
            <Percent
              className="size-4"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold">
              Average rate
            </span>
          </div>

          <p className="mt-2 text-lg font-black">
            {summary.averageInterestRate.toFixed(2)}%
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-2xl bg-white/10 p-4 ring-1 ring-inset ring-white/10">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
            <CalendarDays
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-violet-100">
              Next payment
            </p>

            <p className="mt-1 font-black">
              {summary.nextPaymentAmount !== null
                ? formatMoney(
                    summary.nextPaymentAmount,
                    summary.currency,
                  )
                : "No payment due"}
            </p>

            <p className="mt-1 text-xs text-white/65">
              {formatDate(
                summary.nextPaymentDate,
              )}
            </p>
          </div>
        </div>
      </div>

      <Link
        href={paymentHref}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-black text-violet-700 transition hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-violet-700"
      >
        Make a Payment
        <ArrowRight
          className="size-4"
          aria-hidden="true"
        />
      </Link>
    </section>
  );
}
