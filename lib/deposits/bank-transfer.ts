import {
  DEFAULT_BANK_PROCESSING_MESSAGE,
} from "@/lib/deposits/constants";
import {
  DepositMethod,
} from "@/lib/deposits/enums";
import {
  buildPaymentReference,
  normalizeIban,
} from "@/lib/deposits/formatters";
import type {
  BankInstructionSnapshot,
  BankTransferConfiguration,
} from "@/lib/deposits/types";

export function createBankTransferSnapshot({
  configuration,
  depositReference,
  customerName,
}: {
  configuration: BankTransferConfiguration;
  depositReference: string;
  customerName: string;
}): BankInstructionSnapshot {
  const iban = normalizeIban(
    configuration.iban,
  );

  const bic = configuration.bic
    .replace(/\s+/g, "")
    .toUpperCase();

  if (!iban) {
    throw new Error(
      "The active bank transfer configuration does not contain an IBAN.",
    );
  }

  if (!bic) {
    throw new Error(
      "The active bank transfer configuration does not contain a BIC/SWIFT code.",
    );
  }

  return {
    method:
      DepositMethod.BANK_TRANSFER,
    bankName:
      configuration.bankName.trim(),
    accountHolderName:
      configuration.accountHolderName.trim(),
    iban,
    bic,
    paymentReference:
      buildPaymentReference({
        format:
          configuration.paymentReferenceFormat,
        depositReference,
        customerName,
      }),
    processingTime:
      configuration.processingTime.trim(),
    instructions:
      configuration.instructions.trim() ||
      DEFAULT_BANK_PROCESSING_MESSAGE,
    minimumAmount:
      configuration.minimumAmount,
    maximumAmount:
      configuration.maximumAmount,
  };
}
