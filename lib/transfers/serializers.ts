import type { TransferAccountRecord } from "@/lib/transfers/account-queries";
import {
  formatMoney,
  maskAccountNumber,
  maskEmail,
  maskPhone,
} from "@/lib/transfers/formatters";
import type {
  NoveraRecipient,
  ResolvedIbanRecipient,
  TransferSourceAccount,
} from "@/lib/transfers/types";
import { formatIban } from "@/lib/transfers/formatters";

function fullName(user: {
  firstName: string;
  middleName: string | null;
  lastName: string;
}): string {
  return [user.firstName, user.middleName, user.lastName].filter(Boolean).join(" ");
}

export function serializeSourceAccount(
  account: TransferAccountRecord,
): TransferSourceAccount {
  const eligible =
    account.status === "ACTIVE" &&
    account.frozenAt === null &&
    account.closedAt === null &&
    account.user.status === "ACTIVE" &&
    account.user.kycCase?.status === "VERIFIED";

  return {
    id: account.id,
    publicId: account.publicId,
    displayName: account.displayName?.trim() || "Novera Main Account",
    maskedAccountNumber: maskAccountNumber(account.accountNumber),
    maskedIban: account.iban ? `${formatIban(account.iban).slice(0, 7)} •••• ${account.iban.slice(-4)}` : null,
    availableBalance: account.availableBalance.toString(),
    formattedAvailableBalance: formatMoney(
      account.availableBalance.toString(),
      account.currency,
    ),
    currency: account.currency,
    status: account.status,
    eligible,
  };
}

export function serializeRecipientSearchResult(user: {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string;
  phone: string | null;
  accounts: { id: string }[];
}): NoveraRecipient | null {
  const account = user.accounts[0];
  if (!account) return null;

  return {
    id: user.id,
    userId: user.id,
    accountId: account.id,
    displayName: fullName(user),
    maskedIdentifier: user.email ? maskEmail(user.email) : maskPhone(user.phone),
    verified: true,
  };
}

export function serializeResolvedIban(
  account: TransferAccountRecord,
): ResolvedIbanRecipient {
  if (!account.iban) throw new Error("Recipient account has no IBAN.");

  return {
    userId: account.userId,
    accountId: account.id,
    displayName: fullName(account.user),
    iban: account.iban,
    formattedIban: formatIban(account.iban),
    currency: account.currency,
    verified: true,
  };
}
