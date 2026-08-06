import {
  verifyTransferConfirmationCode,
} from "@/lib/transfers/confirmation-code";
import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  verifyTransferQuoteToken,
} from "@/lib/transfers/quote-service";
import {
  executeInternalTransfer,
} from "@/lib/transfers/transfer-service";
import type {
  TransferConfirmationInput,
  TransferConfirmationResult,
} from "@/lib/transfers/types";

function normalizeConfirmationCode(
  value: string | null | undefined,
): string {
  const code =
    value?.replace(/\s+/g, "") ?? "";

  if (!/^\d{6}$/.test(code)) {
    throw new TransferServiceError(
      "INVALID_CONFIRMATION_CODE",
      "Enter the 6-digit verification code sent to your email.",
      422,
    );
  }

  return code;
}

function normalizeQuoteToken(
  value: string | null | undefined,
): string {
  const token = value?.trim() ?? "";

  if (!token) {
    throw new TransferServiceError(
      "QUOTE_TOKEN_REQUIRED",
      "A valid transfer quote is required.",
      422,
    );
  }

  return token;
}

/**
 * Confirms and executes an internal Novera transfer.
 *
 * Security flow:
 * 1. Validate and verify the signed transfer quote.
 * 2. Ensure the quote belongs to the authenticated customer.
 * 3. Verify and atomically consume the email confirmation code.
 * 4. Execute the transfer.
 *
 * The confirmation code is consumed before execution so it cannot be reused.
 * The transfer service must remain idempotent to safely handle retries after
 * an unexpected network interruption.
 */
export async function confirmTransfer(
  input: TransferConfirmationInput,
): Promise<TransferConfirmationResult> {
  const quoteToken =
    normalizeQuoteToken(
      input.quoteToken,
    );

  const confirmationCode =
    normalizeConfirmationCode(
      input.confirmationCode,
    );

  const quote =
    verifyTransferQuoteToken(
      quoteToken,
    );

  if (
    quote.userId !== input.userId
  ) {
    throw new TransferServiceError(
      "QUOTE_OWNERSHIP_MISMATCH",
      "This transfer quote does not belong to the authenticated customer.",
      403,
    );
  }

  await verifyTransferConfirmationCode({
    userId: input.userId,
    quoteId: quote.quoteId,
    code: confirmationCode,
    consume: true,
  });

  return executeInternalTransfer({
    ...input,
    quoteToken,
    confirmationCode,
  });
}