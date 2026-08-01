import type {
  AccountsPageAccountRecord,
  AccountsPageTransactionRecord,
} from "@/lib/accounts/queries";
import {
  formatAccountTransactionAmount,
  formatAccountTransactionDate,
  formatAccountsCurrency,
  formatAccountsIban,
  getAccountDisplayName,
  getAccountIconBackgroundClassName,
  getAccountKind,
  getTransactionLabel,
  maskAccountIban,
  maskAccountNumber,
} from "@/lib/accounts/formatters";
import type {
  AccountListItemData,
  AccountTransaction,
  AccountsTotals,
} from "@/lib/accounts/types";

export function serializeAccountList(
  records: AccountsPageAccountRecord[],
): AccountListItemData[] {
  return records.map((record, index) => {
    const isPrimary = index === 0;
    const kind = getAccountKind({
      type: record.type,
      displayName: record.displayName,
      isPrimary,
    });

    return {
      id: record.id,
      publicId: record.publicId,
      accountNumber: record.accountNumber,
      maskedAccountNumber:
        maskAccountNumber(record.accountNumber),
      iban: formatAccountsIban(record.iban),
      maskedIban: maskAccountIban(record.iban),
      normalizedIban:
        record.normalizedIban ??
        record.iban?.replace(/\s+/g, "").toUpperCase() ??
        null,
      bic: record.bic,
      bankCode: record.bankCode,
      type: record.type,
      kind,
      status: record.status,
      currency: record.currency,
      displayName: getAccountDisplayName({
        type: record.type,
        displayName: record.displayName,
        isPrimary,
      }),
      availableBalance:
        record.availableBalance.toString(),
      currentBalance:
        record.currentBalance.toString(),
      reservedBalance:
        record.reservedBalance.toString(),
      formattedAvailableBalance:
        formatAccountsCurrency(
          record.availableBalance.toString(),
          record.currency,
        ),
      countryCode: record.countryCode,
      openedAt:
        record.openedAt?.toISOString() ?? null,
      frozenAt:
        record.frozenAt?.toISOString() ?? null,
      freezeReason: record.freezeReason,
      iconBackgroundClassName:
        getAccountIconBackgroundClassName(kind),
    };
  });
}

export function buildAccountsTotals({
  accounts,
  currency,
}: {
  accounts: AccountsPageAccountRecord[];
  currency: string;
}): AccountsTotals {
  const totalBalance = accounts.reduce(
    (sum, account) =>
      sum + Number(account.currentBalance),
    0,
  );
  const availableBalance = accounts.reduce(
    (sum, account) =>
      sum + Number(account.availableBalance),
    0,
  );
  const blockedFunds = accounts.reduce(
    (sum, account) =>
      sum + Number(account.reservedBalance),
    0,
  );

  return {
    currency,
    totalBalance: totalBalance.toString(),
    availableBalance: availableBalance.toString(),
    blockedFunds: blockedFunds.toString(),
    formattedTotalBalance:
      formatAccountsCurrency(totalBalance, currency),
    formattedAvailableBalance:
      formatAccountsCurrency(
        availableBalance,
        currency,
      ),
    formattedBlockedFunds:
      formatAccountsCurrency(blockedFunds, currency),
  };
}

export function serializeAccountTransactions({
  records,
  userId,
}: {
  records: AccountsPageTransactionRecord[];
  userId: string;
}): AccountTransaction[] {
  return records.map((record) => {
    const fromBelongsToUser =
      record.fromAccount !== null &&
      record.fromAccountId === record.fromAccount.id;

    const selectedAccount =
      record.direction === "INCOMING"
        ? record.toAccount
        : record.fromAccount ?? record.toAccount;

    const direction =
      record.fromAccount &&
      record.toAccount &&
      record.direction === "INTERNAL"
        ? "INTERNAL"
        : record.direction;

    return {
      id: record.id,
      publicId: record.publicId,
      reference: record.reference,
      label: getTransactionLabel(record),
      description: record.description,
      merchantName: record.merchantName,
      type: record.type,
      status: record.status,
      direction,
      amount: record.amount.toString(),
      currency: record.currency,
      formattedAmount:
        formatAccountTransactionAmount({
          amount: record.amount.toString(),
          currency: record.currency,
          direction,
        }),
      createdAt: record.createdAt.toISOString(),
      formattedDate:
        formatAccountTransactionDate(
          record.createdAt,
        ),
      accountId: selectedAccount?.id ?? null,
      accountPublicId:
        selectedAccount?.publicId ?? null,
      accountDisplayName:
        selectedAccount?.displayName?.trim() ||
        (fromBelongsToUser
          ? "Novera Account"
          : "Novera Account"),
    };
  });
}
