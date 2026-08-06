"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeEuro,
  CreditCard,
  Landmark,
  ReceiptText,
  WalletCards,
} from "lucide-react";

import type { AnalyticsResponse } from "@/lib/analytics/types";

import AnalyticsHeader from "./analytics-header";
import AnalyticsSummaryCard from "./analytics-summary-card";

interface AnalyticsPageClientProps {
  data: AnalyticsResponse;
}

function formatCurrency(value: number, currency = "EUR"): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function AnalyticsPageClient({
  data,
}: AnalyticsPageClientProps) {
  const { summary, accounts, recentTransactions } = data;
  const mainCurrency = accounts[0]?.currency ?? "EUR";

  const summaryCards = [
    {
      title: "Total balance",
      value: formatCurrency(summary.totalBalance, mainCurrency),
      description: "Current balance across all accounts",
      icon: WalletCards,
      tone: "primary" as const,
    },
    {
      title: "Available balance",
      value: formatCurrency(summary.availableBalance, mainCurrency),
      description: "Funds currently available to use",
      icon: BadgeEuro,
      tone: "success" as const,
    },
    {
      title: "Money in",
      value: formatCurrency(summary.totalMoneyIn, mainCurrency),
      description: `${summary.incomingTransactions} incoming transaction${
        summary.incomingTransactions === 1 ? "" : "s"
      }`,
      icon: ArrowDownLeft,
      tone: "success" as const,
    },
    {
      title: "Money out",
      value: formatCurrency(summary.totalMoneyOut, mainCurrency),
      description: `${summary.outgoingTransactions} outgoing transaction${
        summary.outgoingTransactions === 1 ? "" : "s"
      }`,
      icon: ArrowUpRight,
      tone: "warning" as const,
    },
    {
      title: "Transactions",
      value: summary.totalTransactions.toLocaleString("en-GB"),
      description: `${summary.pendingTransactions} pending · ${summary.failedTransactions} failed`,
      icon: ReceiptText,
      tone: "neutral" as const,
    },
    {
      title: "Active cards",
      value: summary.activeCards.toLocaleString("en-GB"),
      description: `${summary.frozenCards} frozen card${
        summary.frozenCards === 1 ? "" : "s"
      }`,
      icon: CreditCard,
      tone: "neutral" as const,
    },
    {
      title: "Active loans",
      value: summary.activeLoans.toLocaleString("en-GB"),
      description: formatCurrency(
        summary.outstandingLoanBalance,
        mainCurrency,
      ),
      icon: Landmark,
      tone: "neutral" as const,
    },
  ];

  return (
    <main className="min-h-full bg-slate-50 px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-10">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <AnalyticsHeader />

        <section
          aria-label="Analytics summary"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {summaryCards.map((card) => (
            <AnalyticsSummaryCard
              key={card.title}
              title={card.title}
              value={card.value}
              description={card.description}
              icon={card.icon}
              tone={card.tone}
            />
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold text-slate-950 sm:text-lg">
                Financial overview
              </h2>
              <p className="text-sm text-slate-500">
                Your live account activity will appear here.
              </p>
            </div>

            <div className="mt-6 flex min-h-64 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
              <div>
                <ReceiptText
                  aria-hidden="true"
                  className="mx-auto h-8 w-8 text-slate-400"
                />
                <p className="mt-3 text-sm font-medium text-slate-700">
                  Chart coming next
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  No estimated or invented financial data is displayed.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-950 sm:text-lg">
                  Recent transactions
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Latest recorded activity
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {recentTransactions.length}
              </span>
            </div>

            {recentTransactions.length === 0 ? (
              <div className="flex min-h-64 items-center justify-center text-center">
                <div>
                  <ReceiptText
                    aria-hidden="true"
                    className="mx-auto h-8 w-8 text-slate-400"
                  />
                  <p className="mt-3 text-sm font-medium text-slate-700">
                    No transactions yet
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Your latest transactions will appear here.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5 divide-y divide-slate-100">
                {recentTransactions.slice(0, 5).map((transaction) => {
                  const isIncoming = transaction.direction === "INCOMING";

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
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {transaction.merchantName ??
                            transaction.description ??
                            transaction.type.replaceAll("_", " ")}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {new Intl.DateTimeFormat("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }).format(new Date(transaction.createdAt))}
                        </p>
                      </div>

                      <div className="text-right">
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
          </div>
        </section>
      </div>
    </main>
  );
}
