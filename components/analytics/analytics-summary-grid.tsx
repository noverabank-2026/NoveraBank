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

import type { AnalyticsSummary } from "@/lib/analytics/types";

import AnalyticsSummaryCard from "./analytics-summary-card";

interface AnalyticsSummaryGridProps {
  summary: AnalyticsSummary;
  currency?: string;
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default function AnalyticsSummaryGrid({
  summary,
  currency = "EUR",
}: AnalyticsSummaryGridProps) {
  const cards = [
    {
      title: "Total balance",
      value: formatCurrency(summary.totalBalance, currency),
      description: "Current balance across all accounts",
      icon: WalletCards,
      tone: "primary" as const,
    },
    {
      title: "Available balance",
      value: formatCurrency(summary.availableBalance, currency),
      description: "Funds currently available to use",
      icon: BadgeEuro,
      tone: "success" as const,
    },
    {
      title: "Money in",
      value: formatCurrency(summary.totalMoneyIn, currency),
      description: `${summary.incomingTransactions} incoming transaction${
        summary.incomingTransactions === 1 ? "" : "s"
      }`,
      icon: ArrowDownLeft,
      tone: "success" as const,
    },
    {
      title: "Money out",
      value: formatCurrency(summary.totalMoneyOut, currency),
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
      description: `${formatCurrency(
        summary.outstandingLoanBalance,
        currency,
      )} outstanding`,
      icon: Landmark,
      tone: "neutral" as const,
    },
  ];

  return (
    <section
      aria-label="Analytics summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => (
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
  );
}

export type { AnalyticsSummaryGridProps };
