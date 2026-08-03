import {
  AccountStatus,
  PaymentMethodStatus,
  Prisma,
} from "@prisma/client";

import {
  BANK_TRANSFER_METHOD_CODE,
  CRYPTO_USDT_TRC20_METHOD_CODE,
  DEPOSIT_CURRENCY,
} from "@/lib/deposits/constants";
import { prisma } from "@/lib/prisma";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function normalizeLookupValue(
  value: string,
): string {
  return value.trim();
}

function normalizeIbanLookup(
  value: string,
): string {
  return value
    .replace(/\s+/g, "")
    .toUpperCase();
}

function isUuid(
  value: string,
): boolean {
  return UUID_PATTERN.test(
    value,
  );
}

function buildAccountIdentifierWhere(
  accountIdentifier: string,
): Prisma.AccountWhereInput {
  const normalizedIdentifier =
    normalizeLookupValue(
      accountIdentifier,
    );

  const accountConditions:
    Prisma.AccountWhereInput[] = [
      {
        id: normalizedIdentifier,
      },
      {
        accountNumber:
          normalizedIdentifier,
      },
      {
        iban:
          normalizeIbanLookup(
            normalizedIdentifier,
          ),
      },
      {
        normalizedIban:
          normalizeIbanLookup(
            normalizedIdentifier,
          ),
      },
    ];

  /*
   * publicId is stored as PostgreSQL UUID.
   *
   * It must only be included when the incoming value is a valid UUID.
   * Passing a CUID to this field causes PostgreSQL to throw:
   *
   * "Error creating UUID, invalid character"
   */
  if (
    isUuid(
      normalizedIdentifier,
    )
  ) {
    accountConditions.push({
      publicId:
        normalizedIdentifier,
    });
  }

  return {
    OR: accountConditions,
  };
}

function buildDepositIdentifierWhere(
  depositIdentifier: string,
): Prisma.DepositWhereInput {
  const normalizedIdentifier =
    normalizeLookupValue(
      depositIdentifier,
    );

  const depositConditions:
    Prisma.DepositWhereInput[] = [
      {
        id: normalizedIdentifier,
      },
      {
        reference:
          normalizedIdentifier,
      },
    ];

  /*
   * Deposit.publicId is also stored as PostgreSQL UUID.
   * Only query it when the supplied identifier is a valid UUID.
   */
  if (
    isUuid(
      normalizedIdentifier,
    )
  ) {
    depositConditions.push({
      publicId:
        normalizedIdentifier,
    });
  }

  return {
    OR: depositConditions,
  };
}

export async function getDepositAccount({
  userId,
  accountId,
}: {
  userId: string;
  accountId: string;
}) {
  const normalizedUserId =
    userId.trim();

  const normalizedAccountId =
    accountId.trim();

  if (
    !normalizedUserId ||
    !normalizedAccountId
  ) {
    return null;
  }

  return prisma.account.findFirst({
    where: {
      userId:
        normalizedUserId,

      currency:
        DEPOSIT_CURRENCY,

      status:
        AccountStatus.ACTIVE,

      ...buildAccountIdentifierWhere(
        normalizedAccountId,
      ),
    },

    select: {
      id: true,
      publicId: true,
      displayName: true,
      accountNumber: true,
      iban: true,
      normalizedIban: true,
      currency: true,
      status: true,
      availableBalance: true,
      currentBalance: true,

      user: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
  });
}

export async function getActiveDepositPaymentMethods() {
  return prisma.paymentMethod.findMany({
    where: {
      code: {
        in: [
          BANK_TRANSFER_METHOD_CODE,
          CRYPTO_USDT_TRC20_METHOD_CODE,
        ],
      },

      status:
        PaymentMethodStatus.ACTIVE,

      currencies: {
        has: DEPOSIT_CURRENCY,
      },
    },

    orderBy: [
      {
        priority: "asc",
      },
      {
        displayName: "asc",
      },
    ],

    select: {
      id: true,
      publicId: true,
      code: true,
      displayName: true,
      provider: true,
      minimumAmount: true,
      maximumAmount: true,
      processingTimeDescription:
        true,
      priority: true,
      metadata: true,
      providerId: true,

      providerConfig: {
        select: {
          configuration: true,
        },
      },
    },
  });
}

export async function getActiveDepositPaymentMethodByCode(
  code: string,
) {
  const normalizedCode =
    code.trim();

  if (!normalizedCode) {
    return null;
  }

  return prisma.paymentMethod.findFirst({
    where: {
      code:
        normalizedCode,

      status:
        PaymentMethodStatus.ACTIVE,

      currencies: {
        has: DEPOSIT_CURRENCY,
      },
    },

    select: {
      id: true,
      publicId: true,
      code: true,
      displayName: true,
      provider: true,
      minimumAmount: true,
      maximumAmount: true,
      processingTimeDescription:
        true,
      priority: true,
      metadata: true,
      providerId: true,

      providerConfig: {
        select: {
          configuration: true,
        },
      },
    },
  });
}

export async function getLatestEurUsdtRate() {
  const now =
    new Date();

  return prisma.exchangeRate.findFirst({
    where: {
      baseCurrency:
        "EUR",

      quoteCurrency:
        "USDT",

      effectiveAt: {
        lte: now,
      },

      OR: [
        {
          expiresAt: null,
        },
        {
          expiresAt: {
            gt: now,
          },
        },
      ],
    },

    orderBy: {
      effectiveAt:
        "desc",
    },
  });
}

export async function getDepositById({
  userId,
  depositId,
}: {
  userId: string;
  depositId: string;
}) {
  const normalizedUserId =
    userId.trim();

  const normalizedDepositId =
    depositId.trim();

  if (
    !normalizedUserId ||
    !normalizedDepositId
  ) {
    return null;
  }

  return prisma.deposit.findFirst({
    where: {
      userId:
        normalizedUserId,

      ...buildDepositIdentifierWhere(
        normalizedDepositId,
      ),
    },
  });
}