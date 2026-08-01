import type { Prisma } from "@prisma/client";

import {
  formatWithdrawIban,
} from "@/lib/withdraw/formatters";
import type {
  ConfirmWithdrawResult,
  WithdrawAccount,
  WithdrawalHistoryItem,
} from "@/lib/withdraw/types";

export function serializeWithdrawAccount(
  account: {
    id: string;
    publicId: string;
    accountNumber: string;
    iban: string | null;
    displayName: string | null;
    currency: string;
    countryCode: string;
    status: WithdrawAccount["status"];
    availableBalance: Prisma.Decimal;
    currentBalance: Prisma.Decimal;
    reservedBalance: Prisma.Decimal;
  },
): WithdrawAccount {
  return {
    id: account.id,
    publicId: account.publicId,
    accountNumber: account.accountNumber,
    iban: formatWithdrawIban(account.iban),
    displayName:
      account.displayName || "Novera Primary Account",
    currency: account.currency,
    countryCode: account.countryCode,
    status: account.status,
    availableBalance: account.availableBalance.toString(),
    currentBalance: account.currentBalance.toString(),
    reservedBalance: account.reservedBalance.toString(),
  };
}

export function serializeConfirmedWithdrawal(
  withdrawal: {
    id: string;
    publicId: string;
    reference: string;
    status: ConfirmWithdrawResult["status"];
    complianceStatus: ConfirmWithdrawResult["complianceStatus"];
    amount: Prisma.Decimal;
    currency: string;
    fee: Prisma.Decimal;
    processingTime: number | null;
    createdAt: Date;
  },
): ConfirmWithdrawResult {
  return {
    id: withdrawal.id,
    publicId: withdrawal.publicId,
    reference: withdrawal.reference,
    status: withdrawal.status,
    complianceStatus: withdrawal.complianceStatus,
    amount: withdrawal.amount.toString(),
    currency: withdrawal.currency,
    fee: withdrawal.fee.toString(),
    processingTime: withdrawal.processingTime,
    createdAt: withdrawal.createdAt.toISOString(),
  };
}

export function serializeWithdrawalHistoryItem(
  withdrawal: {
    id: string;
    publicId: string;
    reference: string;
    status: WithdrawalHistoryItem["status"];
    complianceStatus: WithdrawalHistoryItem["complianceStatus"];
    amount: Prisma.Decimal;
    currency: string;
    fee: Prisma.Decimal;
    processingTime: number | null;
    createdAt: Date;
    completedAt: Date | null;
    cancelledAt: Date | null;
    failedAt: Date | null;
    failureReason: string | null;
    method: {
      name: string;
      type: WithdrawalHistoryItem["method"]["type"];
    };
    account: {
      displayName: string | null;
      iban: string | null;
    };
  },
): WithdrawalHistoryItem {
  return {
    ...serializeConfirmedWithdrawal(withdrawal),
    method: {
      name: withdrawal.method.name,
      type: withdrawal.method.type,
    },
    account: {
      displayName:
        withdrawal.account.displayName ||
        "Novera Primary Account",
      iban: formatWithdrawIban(withdrawal.account.iban),
    },
    completedAt:
      withdrawal.completedAt?.toISOString() ?? null,
    cancelledAt:
      withdrawal.cancelledAt?.toISOString() ?? null,
    failedAt:
      withdrawal.failedAt?.toISOString() ?? null,
    failureReason: withdrawal.failureReason,
  };
}
