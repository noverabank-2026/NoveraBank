import {
  AccountOwnershipType,
  AccountStatus,
  AccountType,
  AuditActorType,
  KycStatus,
  LedgerAccountType,
  LedgerPostingSide,
  Prisma,
  UserRole,
  UserStatus,
} from "@prisma/client";

import {
  generateUniqueAccountNumber,
} from "@/lib/banking/account-number";
import {
  getPrimaryAccountByUserId,
  noveraAccountSelect,
} from "@/lib/banking/account-queries";
import {
  ACCOUNT_PROVISIONING_MAX_ATTEMPTS,
  NOVERA_DEFAULT_CURRENCY,
  NOVERA_IBAN_COUNTRY_CODE,
  NOVERA_INTERNAL_BANK_CODE,
  NOVERA_INTERNAL_BIC,
  NOVERA_LEDGER_CODE_PREFIX,
  NOVERA_PRIMARY_ACCOUNT_DISPLAY_NAME,
} from "@/lib/banking/constants";
import {
  formatIban,
  generateGermanIban,
  normalizeIban,
} from "@/lib/banking/iban";
import {
  AccountProvisioningError,
  type NoveraAccountSummary,
  type ProvisionNoveraAccountInput,
  type ProvisionNoveraAccountResult,
} from "@/lib/banking/types";
import {
  prisma,
} from "@/lib/prisma";

type ProvisionInsideTransactionInput =
  Readonly<{
    userId: string;
    currency: string;
    displayName: string | null;
    requireVerifiedKyc: boolean;
  }>;


function normalizeCurrency(
  value: string | undefined,
): string {
  const currency = (
    value?.trim() ||
    NOVERA_DEFAULT_CURRENCY
  ).toUpperCase();

  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new AccountProvisioningError(
      "INVALID_CURRENCY",
      "The account currency must contain exactly three letters.",
      422,
    );
  }

  return currency;
}

function toAccountSummary(
  account: Awaited<
    ReturnType<
      typeof getPrimaryAccountByUserId
    >
  > extends infer Result
    ? NonNullable<Result>
    : never,
): NoveraAccountSummary {
  if (
    !account.iban ||
    !account.normalizedIban
  ) {
    throw new AccountProvisioningError(
      "ACCOUNT_PROVISIONING_FAILED",
      "The account was created without a complete IBAN.",
      500,
    );
  }

  return {
    id: account.id,
    publicId: account.publicId,
    userId: account.userId,

    ledgerAccountId:
      account.ledgerAccountId,

    accountNumber:
      account.accountNumber,

    iban:
      account.iban,

    normalizedIban:
      account.normalizedIban,

    bankCode:
      account.bankCode,

    bic:
      account.bic,

    type:
      account.type,

    ownershipType:
      account.ownershipType,

    status:
      account.status,

    currency:
      account.currency,

    displayName:
      account.displayName,

    availableBalance:
      account.availableBalance.toString(),

    currentBalance:
      account.currentBalance.toString(),

    reservedBalance:
      account.reservedBalance.toString(),

    countryCode:
      account.countryCode,

    openedAt:
      account.openedAt,

    createdAt:
      account.createdAt,

    updatedAt:
      account.updatedAt,
  };
}

function getLedgerCode(
  currency: string,
  accountNumber: string,
): string {
  return [
    NOVERA_LEDGER_CODE_PREFIX,
    currency,
    accountNumber,
  ].join("-");
}

async function provisionInsideTransaction({
  userId,
  currency,
  displayName,
  requireVerifiedKyc,
}: ProvisionInsideTransactionInput): Promise<ProvisionNoveraAccountResult> {
  return prisma.$transaction(
    async (
      transaction,
    ): Promise<ProvisionNoveraAccountResult> => {
      const user =
        await transaction.user.findUnique({
          where: {
            id: userId,
          },

          select: {
            id: true,
            role: true,
            status: true,
            deletedAt: true,

            kycCase: {
              select: {
                status: true,
              },
            },
          },
        });

      if (!user) {
        throw new AccountProvisioningError(
          "USER_NOT_FOUND",
          "The customer account was not found.",
          404,
        );
      }

      if (user.deletedAt) {
        throw new AccountProvisioningError(
          "USER_DELETED",
          "The customer account has been deleted.",
          409,
        );
      }

      if (
        user.role !==
        UserRole.CUSTOMER
      ) {
        throw new AccountProvisioningError(
          "INVALID_USER_ROLE",
          "Only customer profiles can receive a personal Novera account.",
          403,
        );
      }

      const restrictedStatuses:
        readonly UserStatus[] = [
          UserStatus.SUSPENDED,
          UserStatus.LOCKED,
          UserStatus.CLOSED,
          UserStatus.DECEASED,
        ];

      if (
        restrictedStatuses.includes(
          user.status,
        )
      ) {
        throw new AccountProvisioningError(
          "USER_ACCOUNT_RESTRICTED",
          "The customer profile is not eligible for account provisioning.",
          409,
        );
      }

      if (
        requireVerifiedKyc &&
        user.kycCase?.status !==
          KycStatus.VERIFIED
      ) {
        throw new AccountProvisioningError(
          "KYC_NOT_VERIFIED",
          "Identity verification must be approved before creating an account.",
          409,
        );
      }

      const existingAccount =
        await getPrimaryAccountByUserId(
          transaction,
          userId,
          currency,
        );

      /*
       * The customer already has a complete account.
       */
      if (
        existingAccount?.iban &&
        existingAccount.normalizedIban
      ) {
        return {
          created: false,

          account:
            toAccountSummary(
              existingAccount,
            ),
        };
      }

      /*
       * The account exists but its banking identifiers
       * are incomplete. Complete and activate it.
       */
      if (existingAccount) {
        const existingAccountNumber =
          /^\d{10}$/.test(
            existingAccount.accountNumber,
          )
            ? existingAccount.accountNumber
            : await generateUniqueAccountNumber(
                transaction,
              );

        const generatedIban =
          generateGermanIban({
            accountNumber:
              existingAccountNumber,

            bankCode:
              NOVERA_INTERNAL_BANK_CODE,
          });

        const updatedAccount =
          await transaction.account.update({
            where: {
              id:
                existingAccount.id,
            },

            data: {
              accountNumber:
                existingAccountNumber,

              iban:
                generatedIban.formattedIban,

              normalizedIban:
                normalizeIban(
                  generatedIban.iban,
                ),

              bankCode:
                generatedIban.bankCode,

              bic:
                NOVERA_INTERNAL_BIC,

              countryCode:
                NOVERA_IBAN_COUNTRY_CODE,

              status:
                existingAccount.status ===
                AccountStatus.PENDING
                  ? AccountStatus.ACTIVE
                  : existingAccount.status,

              openedAt:
                existingAccount.openedAt ??
                new Date(),
            },

            select:
              noveraAccountSelect,
          });

        await transaction.auditLog.create({
          data: {
            actorType:
              AuditActorType.SYSTEM,

            action:
              "IBAN_ASSIGNED",

            entityType:
              "Account",

            entityId:
              updatedAccount.id,

            afterData: {
              userId,

              accountNumber:
                updatedAccount.accountNumber,

              normalizedIban:
                updatedAccount.normalizedIban,

              bankCode:
                updatedAccount.bankCode,

              currency:
                updatedAccount.currency,

              status:
                updatedAccount.status,
            },
          },
        });

        return {
          created: false,

          account:
            toAccountSummary(
              updatedAccount,
            ),
        };
      }

      /*
       * No primary account exists.
       * Generate a new account number and IBAN.
       */
      const accountNumber =
        await generateUniqueAccountNumber(
          transaction,
        );

      const generatedIban =
        generateGermanIban({
          accountNumber,

          bankCode:
            NOVERA_INTERNAL_BANK_CODE,
        });

      const ledgerAccount =
        await transaction.ledgerAccount.create({
          data: {
            code:
              getLedgerCode(
                currency,
                accountNumber,
              ),

            name:
              `Novera customer ${currency} current account`,

            type:
              LedgerAccountType.LIABILITY,

            currency,

            isSystem:
              false,

            isActive:
              true,

            normalSide:
              LedgerPostingSide.CREDIT,
          },

          select: {
            id: true,
          },
        });

      const account =
        await transaction.account.create({
          data: {
            userId,

            ledgerAccountId:
              ledgerAccount.id,

            accountNumber,

            iban:
              generatedIban.formattedIban,

            normalizedIban:
              normalizeIban(
                generatedIban.iban,
              ),

            bankCode:
              generatedIban.bankCode,

            bic:
              NOVERA_INTERNAL_BIC,

            type:
              AccountType.CURRENT,

            ownershipType:
              AccountOwnershipType.INDIVIDUAL,

            status:
              AccountStatus.ACTIVE,

            currency,

            displayName:
              displayName ||
              NOVERA_PRIMARY_ACCOUNT_DISPLAY_NAME,

            countryCode:
              NOVERA_IBAN_COUNTRY_CODE,

            openedAt:
              new Date(),

            metadata: {
              internalBankingProgram:
                "NOVERA",

              ibanFormat:
                NOVERA_IBAN_COUNTRY_CODE,

              bankCode:
                NOVERA_INTERNAL_BANK_CODE,

              provisionedAutomatically:
                true,
            },

            members: {
              create: {
                userId,
                role: "OWNER",
              },
            },
          },

          select:
            noveraAccountSelect,
        });

      await transaction.auditLog.create({
        data: {
          actorType:
            AuditActorType.SYSTEM,

          action:
            "BANK_ACCOUNT_CREATED",

          entityType:
            "Account",

          entityId:
            account.id,

          afterData: {
            userId,

            accountNumber:
              account.accountNumber,

            normalizedIban:
              account.normalizedIban,

            bankCode:
              account.bankCode,

            currency:
              account.currency,

            status:
              account.status,
          },
        },
      });

      return {
        created: true,

        account:
          toAccountSummary(
            account,
          ),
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
}

/**
 * Creates or retrieves the customer's primary
 * Novera account.
 */
export async function provisionNoveraAccount(
  input: ProvisionNoveraAccountInput,
): Promise<ProvisionNoveraAccountResult> {
  const userId =
    input.userId.trim();

  if (!userId) {
    throw new AccountProvisioningError(
      "USER_NOT_FOUND",
      "A valid customer identifier is required.",
      400,
    );
  }

  const currency =
    normalizeCurrency(
      input.currency,
    );

  const displayName =
    input.displayName?.trim() ||
    null;

  const requireVerifiedKyc =
    input.requireVerifiedKyc ??
    false;

  for (
    let attempt = 1;
    attempt <=
    ACCOUNT_PROVISIONING_MAX_ATTEMPTS;
    attempt += 1
  ) {
    try {
      return await provisionInsideTransaction({
        userId,
        currency,
        displayName,
        requireVerifiedKyc,
      });
    } catch (error) {
      if (
        error instanceof
        AccountProvisioningError
      ) {
        throw error;
      }

      if (
        error instanceof
          Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002" &&
        attempt <
          ACCOUNT_PROVISIONING_MAX_ATTEMPTS
      ) {
        continue;
      }

      console.error(
        "[NOVERA_ACCOUNT_PROVISIONING_ERROR]",
        {
          userId,
          currency,
          attempt,

          error:
            error instanceof Error
              ? {
                  name:
                    error.name,

                  message:
                    error.message,
                }
              : error,
        },
      );

      throw new AccountProvisioningError(
        "ACCOUNT_PROVISIONING_FAILED",
        "The Novera account could not be created.",
        500,
      );
    }
  }

  throw new AccountProvisioningError(
    "ACCOUNT_PROVISIONING_FAILED",
    "The Novera account could not be created after several attempts.",
    500,
  );
}

export async function getOrCreatePrimaryNoveraAccount(
  input: ProvisionNoveraAccountInput,
): Promise<ProvisionNoveraAccountResult> {
  return provisionNoveraAccount(
    input,
  );
}

export function formatAccountIbanForDisplay(
  iban: string,
): string {
  return formatIban(
    iban,
  );
}