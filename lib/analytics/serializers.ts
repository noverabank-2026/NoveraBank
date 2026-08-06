// lib/analytics/serializers.ts

import type {
  AnalyticsAccount,
  AnalyticsCard,
  AnalyticsLoan,
  AnalyticsTransaction,
} from "./types";

export function serializeAccount(account: {
  id: string;
  iban: string | null;
  displayName: string | null;
  currency: string;
  availableBalance: unknown;
  currentBalance: unknown;
  reservedBalance: unknown;
}): AnalyticsAccount {
  return {
    id: account.id,
    iban: account.iban,
    displayName: account.displayName,
    currency: account.currency,

    availableBalance: Number(account.availableBalance),
    currentBalance: Number(account.currentBalance),
    reservedBalance: Number(account.reservedBalance),
  };
}

export function serializeAccounts(
  accounts: Parameters<typeof serializeAccount>[0][],
): AnalyticsAccount[] {
  return accounts.map(serializeAccount);
}

export function serializeTransaction(transaction: {
  id: string;
  reference: string;
  type: string;
  status: string;
  direction: string;
  amount: unknown;
  feeAmount: unknown;
  currency: string;
  description: string | null;
  merchantName: string | null;
  createdAt: Date;
  completedAt: Date | null;
}): AnalyticsTransaction {
  return {
    id: transaction.id,
    reference: transaction.reference,

    type: transaction.type,
    status: transaction.status,
    direction: transaction.direction,

    amount: Number(transaction.amount),
    feeAmount: Number(transaction.feeAmount),

    currency: transaction.currency,

    description: transaction.description,
    merchantName: transaction.merchantName,

    createdAt: transaction.createdAt.toISOString(),
    completedAt: transaction.completedAt
      ? transaction.completedAt.toISOString()
      : null,
  };
}

export function serializeTransactions(
  transactions: Parameters<typeof serializeTransaction>[0][],
): AnalyticsTransaction[] {
  return transactions.map(serializeTransaction);
}

export function serializeCard(card: {
  id: string;
  last4: string;
  status: string;
  network: string;
  type: string;
}): AnalyticsCard {
  return {
    id: card.id,
    last4: card.last4,
    status: card.status,
    network: card.network,
    type: card.type,
  };
}

export function serializeCards(
  cards: Parameters<typeof serializeCard>[0][],
): AnalyticsCard[] {
  return cards.map(serializeCard);
}

export function serializeLoan(loan: {
  id: string;
  status: string;
  principalAmount: unknown;
  outstandingPrincipal: unknown;
  currency: string;
  nextPaymentDate: Date | null;
}): AnalyticsLoan {
  return {
    id: loan.id,
    status: loan.status,

    principalAmount: Number(loan.principalAmount),
    outstandingPrincipal: Number(
      loan.outstandingPrincipal,
    ),

    currency: loan.currency,

    nextPaymentDate: loan.nextPaymentDate
      ? loan.nextPaymentDate.toISOString()
      : null,
  };
}

export function serializeLoans(
  loans: Parameters<typeof serializeLoan>[0][],
): AnalyticsLoan[] {
  return loans.map(serializeLoan);
}