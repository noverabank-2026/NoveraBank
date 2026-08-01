import {
  maskWithdrawIban,
  normalizeMoney,
} from "@/lib/withdraw/formatters";
import type {
  WithdrawalReceipt,
} from "@/lib/withdraw/types";

export function buildWithdrawalReceipt(
  withdrawal: {
    reference: string;
    status: WithdrawalReceipt["status"];
    amount: { toString(): string };
    fee: { toString(): string };
    currency: string;
    createdAt: Date;
    completedAt: Date | null;
    method: { name: string };
    account: {
      displayName: string | null;
      iban: string | null;
    };
  },
): WithdrawalReceipt {
  const amount = Number(withdrawal.amount.toString());
  const fee = Number(withdrawal.fee.toString());

  return {
    reference: withdrawal.reference,
    status: withdrawal.status,
    method: withdrawal.method.name,
    accountName:
      withdrawal.account.displayName ||
      "Novera Primary Account",
    maskedIban: maskWithdrawIban(withdrawal.account.iban),
    amount: normalizeMoney(amount),
    fee: normalizeMoney(fee),
    totalDeduction: normalizeMoney(amount + fee),
    currency: withdrawal.currency,
    createdAt: withdrawal.createdAt.toISOString(),
    completedAt:
      withdrawal.completedAt?.toISOString() ?? null,
  };
}
