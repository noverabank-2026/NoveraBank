"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
} from "lucide-react";

import type { AnalyticsTransaction } from "@/lib/analytics/types";

import AnalyticsEmptyState from "./analytics-empty-state";

interface AnalyticsRecentTransactionsProps {
  transactions: AnalyticsTransaction[];
  limit?: number;
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getTransactionLabel(
  transaction: AnalyticsTransaction,
): string {
  return (
    transaction.merchantName ??
    transaction.description ??
    transaction.type.replaceAll("_", " ")
  );
}

export default function AnalyticsRecentTransactions({
  transactions,
  limit = 5,
}: AnalyticsRecentTransactionsProps) {
  const visibleTransactions = transactions.slice(
    0,
    Math.max(0, limit),
  );

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-950 sm:text-lg">
            Recent transactions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Latest recorded account activity
          </p>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          {transactions.length}
        </span>
      </div>

      {visibleTransactions.length === 0 ? (
        <AnalyticsEmptyState
          className="min-h-64"
          icon={ReceiptText}
          title="No transactions yet"
          description="Your latest transactions will appear here."
        />
      ) : (
        <div className="mt-5 divide-y divide-slate-100">
          {visibleTransactions.map((transaction) => {
            const isIncoming =
              transaction.direction === "INCOMING";

            return (
              <article
                key={transaction.id}
                className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                    isIncoming
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-violet-50 text-violet-600"
                  }`}
                >
                  {isIncoming ? (
                    <ArrowDownLeft
                      aria-hidden="true"
                      className="h-5 w-5"
                    />
                  ) : (
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-5 w-5"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold capitalize text-slate-900">
                    {getTransactionLabel(transaction)}
                  </p>

                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {formatDate(transaction.createdAt)}
                    {" · "}
                    {transaction.reference}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p
                    className={`text-sm font-semibold ${
                      isIncoming
                        ? "text-emerald-600"
                        : "text-slate-950"
                    }`}
                  >
                    {isIncoming ? "+" : "-"}
                    {formatCurrency(
                      transaction.amount,
                      transaction.currency,
                    )}
                  </p>

                  <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                    {transaction.status.replaceAll("_", " ")}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export type { AnalyticsRecentTransactionsProps };
