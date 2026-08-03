import type {
  WithdrawalMethodType,
} from "@prisma/client";

import {
  maskIban,
  maskWalletIdentifier,
} from "@/lib/withdraw/destinations/masking";
import type {
  WithdrawalDestinationKind,
  WithdrawalDestinationRecord,
  WithdrawalDestinationView,
} from "@/lib/withdraw/destinations/types";

function getDestinationKind(
  methodType: WithdrawalMethodType,
): WithdrawalDestinationKind {
  switch (methodType) {
    case "BANK_TRANSFER":
      return "BANK_ACCOUNT";
    case "DEBIT_CARD":
      return "PAYMENT_CARD";
    case "MOBILE_WALLET":
      return "MOBILE_WALLET";
    case "NOVERA_WALLET":
      return "NOVERA_WALLET";
  }
}

export function serializeWithdrawalDestination(
  destination: WithdrawalDestinationRecord,
): WithdrawalDestinationView {
  return {
    id: destination.id,
    publicId: destination.publicId,
    methodType: destination.methodType,
    kind: getDestinationKind(destination.methodType),
    nickname: destination.nickname,
    accountHolderName: destination.accountHolderName,
    countryCode: destination.countryCode,
    currency: destination.currency,
    bankName: destination.bankName,
    maskedIban: maskIban(destination.iban),
    bic: destination.bic,
    cardBrand: destination.cardBrand,
    cardLast4: destination.cardLast4,
    cardExpiryMonth: destination.cardExpiryMonth,
    cardExpiryYear: destination.cardExpiryYear,
    walletProvider: destination.walletProvider,
    maskedWalletIdentifier: maskWalletIdentifier(
      destination.walletIdentifier,
    ),
    isDefault: destination.isDefault,
    isVerified: destination.isVerified,
    isActive: destination.isActive,
    createdAt: destination.createdAt.toISOString(),
    updatedAt: destination.updatedAt.toISOString(),
  };
}
