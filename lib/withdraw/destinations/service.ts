import type {
  Prisma,
  WithdrawalMethodType,
} from "@prisma/client";

import {
  WITHDRAW_DESTINATION_MAX_PER_USER,
} from "@/lib/withdraw/destinations/constants";
import {
  normalizeIban,
} from "@/lib/withdraw/destinations/bank-account";
import {
  normalizeAccountHolderName,
  normalizeBic,
  normalizeCountryCode,
  normalizeCurrency,
  normalizeNickname,
  normalizeWalletIdentifier,
} from "@/lib/withdraw/destinations/formatters";
import {
  assertDestinationOwnership,
} from "@/lib/withdraw/destinations/permissions";
import {
  countUserDestinations,
  getDestinationById,
  getUserDestinations,
} from "@/lib/withdraw/destinations/queries";
import {
  serializeWithdrawalDestination,
} from "@/lib/withdraw/destinations/serializers";
import type {
  CreateWithdrawalDestinationInput,
  UpdateWithdrawalDestinationInput,
  WithdrawalDestinationView,
} from "@/lib/withdraw/destinations/types";
import {
  withdrawalDestinationSelect,
} from "@/lib/withdraw/destinations/types";
import { prisma } from "@/lib/prisma";

export async function listWithdrawalDestinations({
  userId,
  methodType,
}: {
  userId: string;
  methodType?: WithdrawalMethodType;
}): Promise<WithdrawalDestinationView[]> {
  const destinations = await getUserDestinations({
    userId,
    methodType,
  });

  return destinations.map(
    serializeWithdrawalDestination,
  );
}

export async function createWithdrawalDestination({
  userId,
  input,
}: {
  userId: string;
  input: CreateWithdrawalDestinationInput;
}): Promise<WithdrawalDestinationView> {
  const count = await countUserDestinations(userId);

  if (count >= WITHDRAW_DESTINATION_MAX_PER_USER) {
    throw new Error(
      "The maximum number of withdrawal destinations has been reached.",
    );
  }

  const data: Prisma.WithdrawalDestinationUncheckedCreateInput = {
    userId,
    methodType: input.methodType,
    nickname: normalizeNickname(input.nickname),
    accountHolderName: normalizeAccountHolderName(
      input.accountHolderName,
    ),
    countryCode: normalizeCountryCode(input.countryCode),
    currency: normalizeCurrency(input.currency),
    isDefault: input.isDefault ?? false,
    isVerified:
      input.methodType === "NOVERA_WALLET",
    isActive: true,
  };

  if (input.type === "BANK_ACCOUNT") {
    const iban = normalizeIban(input.iban);

    data.bankName = normalizeNickname(input.bankName);
    data.iban = iban;
    data.normalizedIban = iban;
    data.bic = normalizeBic(input.bic);
  }

  if (input.type === "PAYMENT_CARD") {
    data.cardBrand = input.cardBrand;
    data.cardLast4 = input.cardLast4;
    data.cardExpiryMonth = input.cardExpiryMonth;
    data.cardExpiryYear = input.cardExpiryYear;
    data.providerToken = input.providerToken;
  }

  if (input.type === "MOBILE_WALLET") {
    data.walletProvider = input.walletProvider;
    data.walletIdentifier =
      normalizeWalletIdentifier(
        input.walletIdentifier,
      );
  }

  if (input.type === "NOVERA_WALLET") {
    data.walletProvider = "NOVERA";
    data.walletIdentifier =
      normalizeWalletIdentifier(
        input.walletIdentifier,
      );
  }

  return prisma.$transaction(async (transaction) => {
    if (input.isDefault) {
      await transaction.withdrawalDestination.updateMany({
        where: {
          userId,
          methodType: input.methodType,
          deletedAt: null,
        },
        data: {
          isDefault: false,
        },
      });
    }

    const created =
      await transaction.withdrawalDestination.create({
        data,
        select: withdrawalDestinationSelect,
      });

    return serializeWithdrawalDestination(created);
  });
}

export async function updateWithdrawalDestination({
  userId,
  destinationId,
  input,
}: {
  userId: string;
  destinationId: string;
  input: UpdateWithdrawalDestinationInput;
}): Promise<WithdrawalDestinationView> {
  const destination = await getDestinationById({
    userId,
    destinationId,
  });

  assertDestinationOwnership(destination, userId);

  return prisma.$transaction(async (transaction) => {
    if (input.isDefault) {
      await transaction.withdrawalDestination.updateMany({
        where: {
          userId,
          methodType: destination.methodType,
          deletedAt: null,
        },
        data: {
          isDefault: false,
        },
      });
    }

    const updated =
      await transaction.withdrawalDestination.update({
        where: {
          id: destination.id,
        },
        data: {
          ...(input.nickname !== undefined
            ? {
                nickname: normalizeNickname(
                  input.nickname,
                ),
              }
            : {}),
          ...(input.accountHolderName !== undefined
            ? {
                accountHolderName:
                  normalizeAccountHolderName(
                    input.accountHolderName,
                  ),
              }
            : {}),
          ...(input.countryCode !== undefined
            ? {
                countryCode:
                  normalizeCountryCode(
                    input.countryCode,
                  ),
              }
            : {}),
          ...(input.currency !== undefined
            ? {
                currency:
                  normalizeCurrency(
                    input.currency,
                  ),
              }
            : {}),
          ...(input.bankName !== undefined
            ? {
                bankName:
                  normalizeNickname(
                    input.bankName,
                  ),
              }
            : {}),
          ...(input.bic !== undefined
            ? {
                bic: normalizeBic(input.bic),
              }
            : {}),
          ...(input.walletProvider !== undefined
            ? {
                walletProvider:
                  input.walletProvider,
              }
            : {}),
          ...(input.walletIdentifier !== undefined
            ? {
                walletIdentifier:
                  input.walletIdentifier
                    ? normalizeWalletIdentifier(
                        input.walletIdentifier,
                      )
                    : null,
              }
            : {}),
          ...(input.isDefault !== undefined
            ? {
                isDefault: input.isDefault,
              }
            : {}),
        },
        select: withdrawalDestinationSelect,
      });

    return serializeWithdrawalDestination(updated);
  });
}

export async function deleteWithdrawalDestination({
  userId,
  destinationId,
}: {
  userId: string;
  destinationId: string;
}): Promise<void> {
  const destination = await getDestinationById({
    userId,
    destinationId,
  });

  assertDestinationOwnership(destination, userId);

  await prisma.withdrawalDestination.update({
    where: {
      id: destination.id,
    },
    data: {
      isActive: false,
      isDefault: false,
      deletedAt: new Date(),
    },
  });
}

export async function setDefaultWithdrawalDestination({
  userId,
  destinationId,
}: {
  userId: string;
  destinationId: string;
}): Promise<WithdrawalDestinationView> {
  const destination = await getDestinationById({
    userId,
    destinationId,
  });

  assertDestinationOwnership(destination, userId);

  return prisma.$transaction(async (transaction) => {
    await transaction.withdrawalDestination.updateMany({
      where: {
        userId,
        methodType: destination.methodType,
        deletedAt: null,
      },
      data: {
        isDefault: false,
      },
    });

    const updated =
      await transaction.withdrawalDestination.update({
        where: {
          id: destination.id,
        },
        data: {
          isDefault: true,
        },
        select: withdrawalDestinationSelect,
      });

    return serializeWithdrawalDestination(updated);
  });
}

export async function verifyWithdrawalDestination({
  userId,
  destinationId,
}: {
  userId: string;
  destinationId: string;
}): Promise<WithdrawalDestinationView> {
  const destination = await getDestinationById({
    userId,
    destinationId,
  });

  assertDestinationOwnership(destination, userId);

  const updated =
    await prisma.withdrawalDestination.update({
      where: {
        id: destination.id,
      },
      data: {
        isVerified: true,
        isActive: true,
      },
      select: withdrawalDestinationSelect,
    });

  return serializeWithdrawalDestination(updated);
}
