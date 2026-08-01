import { TransferServiceError } from "@/lib/transfers/errors";
import type { TransferAccountRecord } from "@/lib/transfers/account-queries";

export function assertTransferAccountEligible(
  account: TransferAccountRecord | null,
  role: "source" | "recipient",
): asserts account is TransferAccountRecord {
  if (!account) {
    throw new TransferServiceError(
      role === "source" ? "SOURCE_ACCOUNT_NOT_FOUND" : "RECIPIENT_ACCOUNT_NOT_FOUND",
      role === "source"
        ? "The source account was not found."
        : "The recipient account was not found.",
      404,
    );
  }

  if (
    account.status !== "ACTIVE" ||
    account.frozenAt ||
    account.closedAt ||
    account.user.status !== "ACTIVE" ||
    account.user.kycCase?.status !== "VERIFIED"
  ) {
    throw new TransferServiceError(
      "ACCOUNT_NOT_ELIGIBLE",
      `The ${role} account is not eligible for instant transfers.`,
      403,
    );
  }
}

export function assertDifferentAccounts(sourceId: string, recipientId: string): void {
  if (sourceId === recipientId) {
    throw new TransferServiceError(
      "SAME_ACCOUNT_TRANSFER",
      "Choose a different recipient account.",
      422,
    );
  }
}
