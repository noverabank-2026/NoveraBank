import { randomBytes } from "node:crypto";

import {
  Prisma,
  TransactionStatus,
} from "@prisma/client";

import {
  BANK_TRANSFER_METHOD_CODE,
  CRYPTO_USDT_TRC20_METHOD_CODE,
  DEFAULT_BANK_PROCESSING_MESSAGE,
  DEFAULT_CRYPTO_PROCESSING_MESSAGE,
  DEFAULT_CRYPTO_WARNING,
  DEFAULT_DEPOSIT_EXPIRY_MINUTES,
  DEPOSIT_CURRENCY,
  DEPOSIT_REFERENCE_PREFIX,
} from "@/lib/deposits/constants";
import {
  DepositLifecycleStatus,
  DepositMetadataVersion,
  DepositMethod,
  DepositProofStatus,
} from "@/lib/deposits/enums";
import {
  buildPaymentReference,
  normalizeIban,
} from "@/lib/deposits/formatters";
import {
  getActiveDepositPaymentMethodByCode,
  getActiveDepositPaymentMethods,
  getDepositAccount,
  getDepositById,
  getLatestEurUsdtRate,
} from "@/lib/deposits/queries";
import {
  serializeDeposit,
  toJsonInput,
} from "@/lib/deposits/serializers";
import type {
  BankTransferConfiguration,
  CreateDepositInput,
  CreateDepositResult,
  CryptoUsdtConfiguration,
  DepositMetadata,
  DepositMethodConfiguration,
  DepositMethodListResult,
} from "@/lib/deposits/types";
import {
  assertAmountWithinLimits,
} from "@/lib/deposits/validation";
import { prisma } from "@/lib/prisma";

type JsonRecord = Record<
  string,
  unknown
>;

type ActivePaymentMethod =
  NonNullable<
    Awaited<
      ReturnType<
        typeof getActiveDepositPaymentMethodByCode
      >
    >
  >;

function isRecord(
  value: unknown,
): value is JsonRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function readRequiredString(
  source: JsonRecord,
  key: string,
  methodLabel: string,
): string {
  const value = source[key];

  if (
    typeof value !== "string" ||
    value.trim().length === 0
  ) {
    throw new Error(
      `${methodLabel} is not fully configured. Missing field: ${key}.`,
    );
  }

  return value.trim();
}

function readOptionalString(
  source: JsonRecord,
  key: string,
  fallback: string,
): string {
  const value = source[key];

  if (
    typeof value === "string" &&
    value.trim().length > 0
  ) {
    return value.trim();
  }

  return fallback;
}

function decimalToNumber(
  value: Prisma.Decimal | null,
  fallback: number,
): number {
  if (value === null) {
    return fallback;
  }

  const parsed = Number(
    value.toString(),
  );

  if (
    !Number.isFinite(parsed)
  ) {
    return fallback;
  }

  return parsed;
}

function getCombinedConfiguration(
  method: ActivePaymentMethod,
): JsonRecord {
  const providerConfiguration =
    isRecord(
      method.providerConfig
        ?.configuration,
    )
      ? method.providerConfig
          .configuration
      : {};

  const methodMetadata =
    isRecord(method.metadata)
      ? method.metadata
      : {};

  return {
    ...providerConfiguration,
    ...methodMetadata,
  };
}

function validateLimits({
  minimumAmount,
  maximumAmount,
  methodLabel,
}: {
  minimumAmount: number;
  maximumAmount: number;
  methodLabel: string;
}): void {
  if (
    !Number.isFinite(
      minimumAmount,
    ) ||
    minimumAmount <= 0
  ) {
    throw new Error(
      `${methodLabel} has an invalid minimum deposit amount.`,
    );
  }

  if (
    !Number.isFinite(
      maximumAmount,
    ) ||
    maximumAmount <= 0
  ) {
    throw new Error(
      `${methodLabel} has an invalid maximum deposit amount.`,
    );
  }

  if (
    maximumAmount <
    minimumAmount
  ) {
    throw new Error(
      `${methodLabel} has inconsistent deposit limits.`,
    );
  }
}

function mapBankTransferMethod(
  method: ActivePaymentMethod,
  configuration: JsonRecord,
  minimumAmount: number,
  maximumAmount: number,
): DepositMethodConfiguration {
  validateLimits({
    minimumAmount,
    maximumAmount,
    methodLabel:
      "Bank Transfer",
  });

  const normalizedIban =
    normalizeIban(
      readRequiredString(
        configuration,
        "iban",
        "Bank Transfer",
      ),
    );

  if (!normalizedIban) {
    throw new Error(
      "Bank Transfer is not fully configured. The IBAN is invalid.",
    );
  }

  const bic =
    readRequiredString(
      configuration,
      "bic",
      "Bank Transfer",
    )
      .replace(/\s+/g, "")
      .toUpperCase();

  const bankConfiguration: BankTransferConfiguration =
    {
      bankName:
        readRequiredString(
          configuration,
          "bankName",
          "Bank Transfer",
        ),

      accountHolderName:
        readRequiredString(
          configuration,
          "accountHolderName",
          "Bank Transfer",
        ),

      iban:
        normalizedIban,

      bic,

      paymentReferenceFormat:
        readOptionalString(
          configuration,
          "paymentReferenceFormat",
          "{REFERENCE}",
        ),

      minimumAmount,

      maximumAmount,

      processingTime:
        method
          .processingTimeDescription ||
        readOptionalString(
          configuration,
          "processingTime",
          "10–20 min instant / up to 24 hours standard",
        ),

      instructions:
        readOptionalString(
          configuration,
          "instructions",
          DEFAULT_BANK_PROCESSING_MESSAGE,
        ),
    };

  return {
    method:
      DepositMethod.BANK_TRANSFER,

    paymentMethodId:
      method.id,

    paymentMethodPublicId:
      method.publicId,

    code:
      method.code,

    displayName:
      method.displayName,

    priority:
      method.priority,

    configuration:
      bankConfiguration,
  };
}

function mapCryptoMethod(
  method: ActivePaymentMethod,
  configuration: JsonRecord,
  minimumAmount: number,
  maximumAmount: number,
): DepositMethodConfiguration {
  validateLimits({
    minimumAmount,
    maximumAmount,
    methodLabel:
      "Crypto USDT (TRC20)",
  });

  const network =
    readRequiredString(
      configuration,
      "network",
      "Crypto USDT",
    ).toUpperCase();

  if (network !== "TRC20") {
    throw new Error(
      "The crypto deposit network must be TRC20.",
    );
  }

  const walletAddress =
    readRequiredString(
      configuration,
      "walletAddress",
      "Crypto USDT",
    );

  const cryptoConfiguration: CryptoUsdtConfiguration =
    {
      network: "TRC20",

      walletAddress,

      minimumAmount,

      maximumAmount,

      confirmationTime:
        method
          .processingTimeDescription ||
        readOptionalString(
          configuration,
          "confirmationTime",
          "5–10 minutes after blockchain confirmation",
        ),

      instructions:
        readOptionalString(
          configuration,
          "instructions",
          DEFAULT_CRYPTO_PROCESSING_MESSAGE,
        ),

      warning:
        readOptionalString(
          configuration,
          "warning",
          DEFAULT_CRYPTO_WARNING,
        ),
    };

  return {
    method:
      DepositMethod.CRYPTO_USDT_TRC20,

    paymentMethodId:
      method.id,

    paymentMethodPublicId:
      method.publicId,

    code:
      method.code,

    displayName:
      method.displayName,

    priority:
      method.priority,

    configuration:
      cryptoConfiguration,
  };
}

function mapPaymentMethod(
  method: ActivePaymentMethod,
): DepositMethodConfiguration {
  const configuration =
    getCombinedConfiguration(
      method,
    );

  const minimumAmount =
    decimalToNumber(
      method.minimumAmount,
      10,
    );

  const maximumAmount =
    decimalToNumber(
      method.maximumAmount,
      10_000,
    );

  if (
    method.code ===
    BANK_TRANSFER_METHOD_CODE
  ) {
    return mapBankTransferMethod(
      method,
      configuration,
      minimumAmount,
      maximumAmount,
    );
  }

  if (
    method.code ===
    CRYPTO_USDT_TRC20_METHOD_CODE
  ) {
    return mapCryptoMethod(
      method,
      configuration,
      minimumAmount,
      maximumAmount,
    );
  }

  throw new Error(
    `Unsupported deposit payment method code: ${method.code}.`,
  );
}

function resolvePaymentMethodCode(
  method: DepositMethod,
): string {
  if (
    method ===
    DepositMethod.BANK_TRANSFER
  ) {
    return BANK_TRANSFER_METHOD_CODE;
  }

  if (
    method ===
    DepositMethod.CRYPTO_USDT_TRC20
  ) {
    return CRYPTO_USDT_TRC20_METHOD_CODE;
  }

  throw new Error(
    "The selected deposit method is not supported.",
  );
}

function createReference(): string {
  const timestamp =
    Date.now()
      .toString(36)
      .toUpperCase();

  const entropy =
    randomBytes(4)
      .toString("hex")
      .toUpperCase();

  return `${DEPOSIT_REFERENCE_PREFIX}-${timestamp}-${entropy}`;
}

function createEmptyProofSnapshot() {
  return {
    status:
      DepositProofStatus.NOT_UPLOADED,

    storagePath: null,
    fileName: null,
    mimeType: null,
    fileSizeBytes: null,
    uploadedAt: null,
  };
}

function getCustomerName(
  firstName: string,
  lastName: string,
): string {
  const fullName =
    `${firstName} ${lastName}`.trim();

  return (
    fullName ||
    "Novera Customer"
  );
}

function logDepositServiceError({
  error,
  userId,
  accountId,
  method,
  amount,
}: {
  error: unknown;
  userId: string;
  accountId: string;
  method: DepositMethod;
  amount: number;
}): void {
  console.error(
    "[DEPOSIT_SERVICE_CREATE_ERROR]",
    {
      userId,
      accountId,
      method,
      amount,

      error:
        error instanceof Error
          ? {
              name:
                error.name,

              message:
                error.message,

              stack:
                process.env.NODE_ENV ===
                "development"
                  ? error.stack
                  : undefined,
            }
          : error,
    },
  );
}

export async function listDepositMethods(): Promise<DepositMethodListResult> {
  const methods =
    await getActiveDepositPaymentMethods();

  const mappedMethods:
    DepositMethodConfiguration[] =
    [];

  for (const method of methods) {
    try {
      mappedMethods.push(
        mapPaymentMethod(
          method,
        ),
      );
    } catch (error: unknown) {
      console.error(
        "[DEPOSIT_METHOD_CONFIGURATION_ERROR]",
        {
          paymentMethodId:
            method.id,

          paymentMethodCode:
            method.code,

          error:
            error instanceof Error
              ? error.message
              : error,
        },
      );
    }
  }

  return {
    methods:
      mappedMethods.sort(
        (first, second) =>
          first.priority -
          second.priority,
      ),
  };
}

export async function createDeposit({
  userId,
  accountId,
  method,
  amount,
}: CreateDepositInput): Promise<CreateDepositResult> {
  try {
    if (
      !userId ||
      !accountId
    ) {
      throw new Error(
        "The customer and account identifiers are required.",
      );
    }

    if (
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      throw new Error(
        "The deposit amount is invalid.",
      );
    }

    const account =
      await getDepositAccount({
        userId,
        accountId,
      });

    if (!account) {
      throw new Error(
        "The selected EUR account was not found or is unavailable.",
      );
    }

    if (
      account.currency !==
      DEPOSIT_CURRENCY
    ) {
      throw new Error(
        "Deposits can only be credited to an EUR account.",
      );
    }

    const methodCode =
      resolvePaymentMethodCode(
        method,
      );

    const paymentMethod =
      await getActiveDepositPaymentMethodByCode(
        methodCode,
      );

    if (!paymentMethod) {
      throw new Error(
        "The selected deposit method is unavailable.",
      );
    }

    const mappedMethod =
      mapPaymentMethod(
        paymentMethod,
      );

    assertAmountWithinLimits({
      amount,

      minimumAmount:
        mappedMethod
          .configuration
          .minimumAmount,

      maximumAmount:
        mappedMethod
          .configuration
          .maximumAmount,
    });

    const reference =
      createReference();

    const customerName =
      getCustomerName(
        account.user.firstName,
        account.user.lastName,
      );

    const expiresAt =
      new Date(
        Date.now() +
          DEFAULT_DEPOSIT_EXPIRY_MINUTES *
            60_000,
      );

    let metadata:
      DepositMetadata;

    if (
      mappedMethod.method ===
      DepositMethod.BANK_TRANSFER
    ) {
      const config =
        mappedMethod.configuration;

      metadata = {
        version:
          DepositMetadataVersion,

        lifecycleStatus:
          DepositLifecycleStatus.AWAITING_PAYMENT,

        method:
          DepositMethod.BANK_TRANSFER,

        instructions: {
          method:
            DepositMethod.BANK_TRANSFER,

          bankName:
            config.bankName,

          accountHolderName:
            config.accountHolderName,

          iban:
            config.iban,

          bic:
            config.bic,

          paymentReference:
            buildPaymentReference({
              format:
                config.paymentReferenceFormat,

              depositReference:
                reference,

              customerName,
            }),

          processingTime:
            config.processingTime,

          instructions:
            config.instructions,

          minimumAmount:
            config.minimumAmount,

          maximumAmount:
            config.maximumAmount,
        },

        proof:
          createEmptyProofSnapshot(),

        expiresAt:
          expiresAt.toISOString(),

        confirmedByCustomerAt:
          null,

        creditedAt:
          null,
      };
    } else if (
      mappedMethod.method ===
      DepositMethod.CRYPTO_USDT_TRC20
    ) {
      const config =
        mappedMethod.configuration;

      const rate =
        await getLatestEurUsdtRate();

      if (!rate) {
        throw new Error(
          "The EUR to USDT exchange rate is currently unavailable.",
        );
      }

      const exchangeRate =
        Number(
          rate.rate.toString(),
        );

      if (
        !Number.isFinite(
          exchangeRate,
        ) ||
        exchangeRate <= 0
      ) {
        throw new Error(
          "The EUR to USDT exchange rate is invalid.",
        );
      }

      const amountUsdt =
        Math.round(
          amount *
            exchangeRate *
            1_000_000,
        ) / 1_000_000;

      metadata = {
        version:
          DepositMetadataVersion,

        lifecycleStatus:
          DepositLifecycleStatus.AWAITING_PAYMENT,

        method:
          DepositMethod.CRYPTO_USDT_TRC20,

        instructions: {
          method:
            DepositMethod.CRYPTO_USDT_TRC20,

          asset:
            "USDT",

          network:
            "TRC20",

          walletAddress:
            config.walletAddress,

          amountUsdt,

          exchangeRate,

          exchangeRateProvider:
            rate.provider,

          exchangeRateEffectiveAt:
            rate.effectiveAt.toISOString(),

          confirmationTime:
            config.confirmationTime,

          instructions:
            config.instructions,

          warning:
            config.warning,

          minimumAmount:
            config.minimumAmount,

          maximumAmount:
            config.maximumAmount,
        },

        proof:
          createEmptyProofSnapshot(),

        expiresAt:
          expiresAt.toISOString(),

        confirmedByCustomerAt:
          null,

        creditedAt:
          null,
      };
    } else {
      throw new Error(
        "The selected deposit method is unsupported.",
      );
    }

    const deposit =
      await prisma.$transaction(
        async (
          transaction,
        ) => {
          return transaction.deposit.create({
            data: {
              reference,

              userId,

              accountId:
                account.id,

              paymentMethodId:
                paymentMethod.id,

              providerId:
                paymentMethod.providerId,

              amount:
                new Prisma.Decimal(
                  amount,
                ),

              currency:
                DEPOSIT_CURRENCY,

              fee:
                new Prisma.Decimal(
                  0,
                ),

              status:
                TransactionStatus.CREATED,

              metadata:
                toJsonInput(
                  metadata,
                ),
            },
          });
        },
        {
          isolationLevel:
            Prisma
              .TransactionIsolationLevel
              .ReadCommitted,
        },
      );

    return {
      deposit:
        serializeDeposit(
          deposit,
        ),
    };
  } catch (error: unknown) {
    logDepositServiceError({
      error,
      userId,
      accountId,
      method,
      amount,
    });

    throw error;
  }
}

export async function getCustomerDeposit({
  userId,
  depositId,
}: {
  userId: string;
  depositId: string;
}) {
  if (
    !userId ||
    !depositId
  ) {
    return null;
  }

  const deposit =
    await getDepositById({
      userId,
      depositId,
    });

  return deposit
    ? serializeDeposit(
        deposit,
      )
    : null;
}