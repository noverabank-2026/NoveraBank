import { KycStatus } from "@prisma/client";

import {
  formatCurrency,
  formatIbanForDashboard,
  formatMaskedAccountNumber,
  formatTransactionAmount,
  formatTransactionDate,
  formatUserFullName,
  getCurrencyLabel,
  getDashboardAccountDisplayName,
  getTransactionLabel,
} from "@/lib/dashboard/formatters";
import type {
  DashboardAccount,
  DashboardCard,
  DashboardData,
  DashboardTotals,
  DashboardTransaction,
  DashboardUser,
} from "@/lib/dashboard/types";
import type {
  DashboardAccountRecord,
  DashboardCardRecord,
  DashboardTransactionRecord,
  DashboardUserRecord,
} from "@/lib/dashboard/queries";

export function serializeDashboardUser(
  user: DashboardUserRecord,
): DashboardUser {
  return {
    id: user.id,
    publicId: user.publicId,
    firstName: user.firstName,
    middleName: user.middleName,
    lastName: user.lastName,
    fullName: formatUserFullName(user),
    email: user.email,
    status: user.status,
    avatarUrl: user.profile?.avatarPath ?? null,
  };
}

export function serializeDashboardAccount(
  account: DashboardAccountRecord,
): DashboardAccount {
  return {
    id: account.id,
    publicId: account.publicId,
    accountNumber: account.accountNumber,
    maskedAccountNumber:
      formatMaskedAccountNumber(account.accountNumber),
    iban: formatIbanForDashboard(account.iban),
    normalizedIban:
      account.normalizedIban ??
      account.iban?.replace(/\s+/g, "").toUpperCase() ??
      null,
    bankCode: account.bankCode,
    bic: account.bic,
    type: account.type,
    status: account.status,
    currency: account.currency,
    currencyLabel: getCurrencyLabel(account.currency),
    displayName: getDashboardAccountDisplayName({
      displayName: account.displayName,
      currency: account.currency,
    }),
    availableBalance:
      account.availableBalance.toString(),
    currentBalance: account.currentBalance.toString(),
    reservedBalance: account.reservedBalance.toString(),
    countryCode: account.countryCode,
    openedAt: account.openedAt?.toISOString() ?? null,
    createdAt: account.createdAt.toISOString(),
  };
}

export function serializeDashboardTransaction(
  transaction: DashboardTransactionRecord,
): DashboardTransaction {
  const amount = transaction.amount.toString();

  return {
    id: transaction.id,
    publicId: transaction.publicId,
    reference: transaction.reference,
    label: getTransactionLabel(transaction),
    description: transaction.description,
    merchantName: transaction.merchantName,
    type: transaction.type,
    status: transaction.status,
    direction: transaction.direction,
    amount,
    signedAmount:
      transaction.direction === "OUTGOING"
        ? `-${amount}`
        : transaction.direction === "INCOMING"
          ? `+${amount}`
          : amount,
    formattedAmount: formatTransactionAmount({
      amount,
      currency: transaction.currency,
      direction: transaction.direction,
    }),
    currency: transaction.currency,
    createdAt: transaction.createdAt.toISOString(),
    formattedDate: formatTransactionDate(
      transaction.createdAt,
    ),
  };
}

export function serializeDashboardCard(
  card: DashboardCardRecord,
): DashboardCard {
  return {
    id: card.id,
    publicId: card.publicId,
    type: card.type,
    network: card.network,
    status: card.status,
    last4: card.last4,
    cardholderName: card.cardholderName,
    expiryMonth: card.expiryMonth,
    expiryYear: card.expiryYear,
    isFrozen: Boolean(card.frozenAt),
  };
}

export function buildDashboardTotals(
  primaryAccount: DashboardAccount | null,
): DashboardTotals {
  const currency = primaryAccount?.currency ?? "EUR";
  const totalBalance =
    primaryAccount?.currentBalance ?? "0";
  const availableBalance =
    primaryAccount?.availableBalance ?? "0";
  const reservedBalance =
    primaryAccount?.reservedBalance ?? "0";

  return {
    totalBalance,
    availableBalance,
    reservedBalance,
    formattedTotalBalance: formatCurrency(
      totalBalance,
      currency,
    ),
    formattedAvailableBalance: formatCurrency(
      availableBalance,
      currency,
    ),
    currency,
  };
}

export function serializeDashboardData({
  user,
  primaryAccount,
  accounts,
  transactions,
  cards,
  unreadNotifications,
}: {
  user: DashboardUserRecord;
  primaryAccount: DashboardAccountRecord | null;
  accounts: DashboardAccountRecord[];
  transactions: DashboardTransactionRecord[];
  cards: DashboardCardRecord[];
  unreadNotifications: number;
}): DashboardData {
  const serializedPrimaryAccount = primaryAccount
    ? serializeDashboardAccount(primaryAccount)
    : null;

  return {
    user: serializeDashboardUser(user),
    primaryAccount: serializedPrimaryAccount,
    accounts: accounts.map(serializeDashboardAccount),
    transactions: transactions.map(
      serializeDashboardTransaction,
    ),
    cards: cards.map(serializeDashboardCard),
    notifications: {
      unreadCount: unreadNotifications,
    },
    kyc: {
      status:
        user.kycCase?.status ?? KycStatus.NOT_STARTED,
      verified:
        user.kycCase?.status === KycStatus.VERIFIED,
    },
    totals: buildDashboardTotals(
      serializedPrimaryAccount,
    ),
    generatedAt: new Date().toISOString(),
  };
}
