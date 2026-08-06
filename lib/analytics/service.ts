// lib/analytics/service.ts

import {
  CardStatus,
  LoanStatus,
  TransactionDirection,
  TransactionStatus,
} from "@prisma/client";

import { getAnalyticsRawData } from "./queries";
import {
  serializeAccounts,
  serializeCards,
  serializeLoans,
  serializeTransactions,
} from "./serializers";
import type {
  AnalyticsResponse,
  AnalyticsSummary,
} from "./types";

const ACTIVE_LOAN_STATUSES: ReadonlySet<LoanStatus> = new Set([
  LoanStatus.PENDING_DISBURSEMENT,
  LoanStatus.ACTIVE,
  LoanStatus.DELINQUENT,
  LoanStatus.DEFAULTED,
  LoanStatus.RESTRUCTURED,
]);

export async function getAnalytics(
  userId: string,
): Promise<AnalyticsResponse> {
  const {
    accounts,
    transactions,
    recentTransactions,
    cards,
    loans,
  } = await getAnalyticsRawData(userId);

  const summary: AnalyticsSummary = {
    totalBalance: 0,
    availableBalance: 0,
    currentBalance: 0,
    reservedBalance: 0,

    totalTransactions: transactions.length,
    incomingTransactions: 0,
    outgoingTransactions: 0,
    pendingTransactions: 0,
    failedTransactions: 0,

    totalMoneyIn: 0,
    totalMoneyOut: 0,
    totalFees: 0,

    activeCards: 0,
    frozenCards: 0,

    activeLoans: 0,
    outstandingLoanBalance: 0,
  };

  for (const account of accounts) {
    summary.availableBalance += Number(account.availableBalance);
    summary.currentBalance += Number(account.currentBalance);
    summary.reservedBalance += Number(account.reservedBalance);
  }

  summary.totalBalance = summary.currentBalance;

  for (const transaction of transactions) {
    const amount = Number(transaction.amount);
    const feeAmount = Number(transaction.feeAmount);

    summary.totalFees += feeAmount;

    if (transaction.direction === TransactionDirection.INCOMING) {
      summary.incomingTransactions += 1;
      summary.totalMoneyIn += amount;
    }

    if (transaction.direction === TransactionDirection.OUTGOING) {
      summary.outgoingTransactions += 1;
      summary.totalMoneyOut += amount;
    }

    if (
      transaction.status === TransactionStatus.CREATED ||
      transaction.status === TransactionStatus.PENDING ||
      transaction.status === TransactionStatus.PROCESSING ||
      transaction.status === TransactionStatus.AUTHORIZED ||
      transaction.status === TransactionStatus.HELD
    ) {
      summary.pendingTransactions += 1;
    }

    if (
      transaction.status === TransactionStatus.FAILED ||
      transaction.status === TransactionStatus.CANCELLED
    ) {
      summary.failedTransactions += 1;
    }
  }

  for (const card of cards) {
    if (card.status === CardStatus.ACTIVE) {
      summary.activeCards += 1;
    }

    if (card.status === CardStatus.FROZEN) {
      summary.frozenCards += 1;
    }
  }

  for (const loan of loans) {
    if (ACTIVE_LOAN_STATUSES.has(loan.status)) {
      summary.activeLoans += 1;
      summary.outstandingLoanBalance += Number(
        loan.outstandingPrincipal,
      );
    }
  }

  return {
    summary,
    accounts: serializeAccounts(accounts),
    recentTransactions:
      serializeTransactions(recentTransactions),
    cards: serializeCards(cards),
    loans: serializeLoans(loans),
  };
}