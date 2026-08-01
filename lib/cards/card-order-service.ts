import {
  randomBytes,
} from "node:crypto";

import {
  CardNetwork,
  CardStatus,
  CardType,
  Prisma,
} from "@prisma/client";

import {
  generateTestCardLast4,
} from "@/lib/cards/card-number";
import {
  createCardToken,
} from "@/lib/cards/card-security";
import {
  CardServiceError,
} from "@/lib/cards/errors";
import type {
  PhysicalCardOrderInput,
} from "@/lib/cards/types";
import {
  prisma,
} from "@/lib/prisma";

const PHYSICAL_CARD_VALIDITY_YEARS =
  3;

const PENDING_CARD_REQUEST_STATUSES = [
  "PENDING",
  "APPROVED",
  "IN_PRODUCTION",
  "SHIPPED",
] as const;

function createReference(): string {
  return [
    "PCR",
    Date.now().toString(),
    randomBytes(4)
      .toString("hex")
      .toUpperCase(),
  ].join("-");
}

/**
 * Account.id is an internal CUID.
 * Account.publicId is a PostgreSQL UUID.
 *
 * A CUID must never be compared with the UUID
 * publicId column, otherwise Prisma throws P2023.
 */
function isUuid(
  value: string,
): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function normalizeCardholderName(
  value: string,
): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase()
    .slice(0, 80);
}

function calculateCardExpiry(): {
  expiryMonth: number;
  expiryYear: number;
  expiresAt: Date;
} {
  const now = new Date();

  const expiryMonth =
    now.getUTCMonth() + 1;

  const expiryYear =
    now.getUTCFullYear() +
    PHYSICAL_CARD_VALIDITY_YEARS;

  /*
   * The card expires at the end of the
   * displayed expiration month.
   */
  const expiresAt = new Date(
    Date.UTC(
      expiryYear,
      expiryMonth,
      0,
      23,
      59,
      59,
      999,
    ),
  );

  return {
    expiryMonth,
    expiryYear,
    expiresAt,
  };
}

function getAccountWhere(
  userId: string,
  accountIdentifier: string,
): Prisma.AccountWhereInput {
  if (isUuid(accountIdentifier)) {
    return {
      userId,
      status: "ACTIVE",

      OR: [
        {
          id: accountIdentifier,
        },
        {
          publicId:
            accountIdentifier,
        },
      ],
    };
  }

  return {
    userId,
    id: accountIdentifier,
    status: "ACTIVE",
  };
}

export async function createPhysicalCardOrder(
  userId: string,
  input: PhysicalCardOrderInput,
) {
  const normalizedUserId =
    userId.trim();

  const accountIdentifier =
    input.accountId.trim();

  const deliveryAddressId =
    input.deliveryAddressId.trim();

  const cardholderName =
    normalizeCardholderName(
      input.cardholderName,
    );

  if (!normalizedUserId) {
    throw new CardServiceError(
      "INVALID_CARD_USER",
      "A valid customer identifier is required.",
      422,
    );
  }

  if (!accountIdentifier) {
    throw new CardServiceError(
      "ACCOUNT_NOT_ELIGIBLE",
      "Choose an active Novera account.",
      422,
    );
  }

  if (!deliveryAddressId) {
    throw new CardServiceError(
      "ADDRESS_NOT_FOUND",
      "The delivery address was not found.",
      404,
    );
  }

  if (cardholderName.length < 2) {
    throw new CardServiceError(
      "INVALID_CARDHOLDER_NAME",
      "A valid cardholder name is required.",
      422,
    );
  }

  /*
   * Resolve the real internal account ID before
   * performing any card or request query.
   */
  const account =
    await prisma.account.findFirst({
      where: getAccountWhere(
        normalizedUserId,
        accountIdentifier,
      ),

      select: {
        id: true,
        publicId: true,
        userId: true,
        status: true,
        currency: true,
      },
    });

  if (!account) {
    throw new CardServiceError(
      "ACCOUNT_NOT_ELIGIBLE",
      "Choose an active Novera account.",
      422,
    );
  }

  /*
   * Card.accountId stores the internal account CUID.
   * From this point onward, only account.id is used.
   */
  const [
    address,
    duplicateRequest,
  ] = await Promise.all([
    prisma.address.findFirst({
      where: {
        id:
          deliveryAddressId,

        userId:
          normalizedUserId,
      },

      select: {
        id: true,
        userId: true,
        countryCode: true,
      },
    }),

    prisma.physicalCardRequest.findFirst({
      where: {
        userId:
          normalizedUserId,

        card: {
          accountId:
            account.id,
        },

        status: {
          in: [
            ...PENDING_CARD_REQUEST_STATUSES,
          ],
        },
      },

      select: {
        id: true,
        cardId: true,
        status: true,
        createdAt: true,
      },

      orderBy: {
        createdAt:
          "desc",
      },
    }),
  ]);

  if (!address) {
    throw new CardServiceError(
      "ADDRESS_NOT_FOUND",
      "The delivery address was not found.",
      404,
    );
  }

  if (duplicateRequest) {
    throw new CardServiceError(
      "CARD_REQUEST_ALREADY_PENDING",
      "A physical card request is already in progress for this account.",
      409,
    );
  }

  const {
    expiryMonth,
    expiryYear,
    expiresAt,
  } = calculateCardExpiry();

  const network =
    input.network ??
    CardNetwork.VISA;

  try {
    return await prisma.$transaction(
      async (transaction) => {
        /*
         * Recheck inside the transaction to reduce
         * simultaneous duplicate submissions.
         */
        const existingRequest =
          await transaction
            .physicalCardRequest
            .findFirst({
              where: {
                userId:
                  normalizedUserId,

                card: {
                  accountId:
                    account.id,
                },

                status: {
                  in: [
                    ...PENDING_CARD_REQUEST_STATUSES,
                  ],
                },
              },

              select: {
                id: true,
              },
            });

        if (existingRequest) {
          throw new CardServiceError(
            "CARD_REQUEST_ALREADY_PENDING",
            "A physical card request is already in progress for this account.",
            409,
          );
        }

        const providerCardReference =
          createReference();

        const requestReference =
          createReference();

        const card =
          await transaction.card.create({
            data: {
              userId:
                normalizedUserId,

              accountId:
                account.id,

              type:
                CardType.PHYSICAL,

              network,

              status:
                CardStatus.REQUESTED,

              provider:
                "NOVERA_TEST",

              providerCardId:
                providerCardReference,

              last4:
                generateTestCardLast4(),

              cardholderName,

              expiryMonth,
              expiryYear,
              expiresAt,

              /*
               * Development token only.
               * This is not a complete PAN or CVV.
               */
              panToken:
                createCardToken(),

              pinSet:
                false,

              contactlessEnabled:
                true,

              onlinePaymentsEnabled:
                true,

              cashWithdrawalsEnabled:
                true,

              internationalEnabled:
                true,

              activatedAt:
                null,

              frozenAt:
                null,
            },
          });

        const request =
          await transaction
            .physicalCardRequest
            .create({
              data: {
                userId:
                  normalizedUserId,

                cardId:
                  card.id,

                deliveryAddressId:
                  address.id,

                providerReference:
                  requestReference,

                status:
                  "PENDING",

                deliveryStatus:
                  "PENDING",
              },

              include: {
                deliveryAddress:
                  true,
              },
            });

        /*
         * Return the card explicitly.
         *
         * This guarantees to TypeScript that card
         * cannot be null because it was created
         * immediately above in the same transaction.
         */
        return {
          ...request,
          card,
        };
      },
      {
        isolationLevel:
          Prisma.TransactionIsolationLevel
            .Serializable,

        maxWait:
          10_000,

        timeout:
          20_000,
      },
    );
  } catch (error) {
    if (
      error instanceof
      CardServiceError
    ) {
      throw error;
    }

    if (
      error instanceof
        Prisma.PrismaClientKnownRequestError
    ) {
      if (error.code === "P2002") {
        throw new CardServiceError(
          "CARD_REQUEST_ALREADY_PENDING",
          "A physical card request is already in progress for this account.",
          409,
        );
      }

      if (error.code === "P2003") {
        throw new CardServiceError(
          "CARD_REQUEST_RELATION_INVALID",
          "The selected account or delivery address is no longer available.",
          409,
        );
      }

      if (error.code === "P2025") {
        throw new CardServiceError(
          "CARD_REQUEST_RESOURCE_NOT_FOUND",
          "A required account or delivery record could not be found.",
          404,
        );
      }

      if (error.code === "P2034") {
        throw new CardServiceError(
          "CARD_REQUEST_TRANSACTION_CONFLICT",
          "The card request could not be completed because another operation was processed at the same time. Please try again.",
          409,
        );
      }
    }

    console.error(
      "[CREATE_PHYSICAL_CARD_ORDER_ERROR]",
      {
        userId:
          normalizedUserId,

        accountId:
          account.id,

        deliveryAddressId:
          address.id,

        error:
          error instanceof Error
            ? {
                name:
                  error.name,

                message:
                  error.message,

                stack:
                  process.env
                    .NODE_ENV ===
                  "development"
                    ? error.stack
                    : undefined,
              }
            : error,
      },
    );

    throw new CardServiceError(
      "PHYSICAL_CARD_ORDER_FAILED",
      "The physical card order could not be created at this time.",
      500,
    );
  }
}