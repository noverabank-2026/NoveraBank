import { TransferServiceError } from "@/lib/transfers/errors";
import { executeInternalTransfer } from "@/lib/transfers/transfer-service";
import type {
  TransferConfirmationInput,
  TransferConfirmationResult,
} from "@/lib/transfers/types";

export async function confirmTransfer(
  input: TransferConfirmationInput,
): Promise<TransferConfirmationResult> {
  if (input.confirmationCode && !/^\d{4,12}$/.test(input.confirmationCode)) {
    throw new TransferServiceError(
      "INVALID_CONFIRMATION_CODE",
      "Enter a valid confirmation code.",
      422,
    );
  }

  return executeInternalTransfer(input);
}
