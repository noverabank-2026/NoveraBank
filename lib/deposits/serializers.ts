import type { Prisma } from "@prisma/client";

import {
  DepositLifecycleStatus,
  DepositMetadataVersion,
  DepositMethod,
  DepositProofStatus,
} from "@/lib/deposits/enums";
import type {
  DepositMetadata,
  DepositRecord,
  DepositView,
} from "@/lib/deposits/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function readNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : fallback;
}

export function parseDepositMetadata(
  value: Prisma.JsonValue | null,
): DepositMetadata {
  if (!isRecord(value)) {
    throw new Error("The deposit metadata is missing.");
  }

  const instructions = value.instructions;
  const proof = value.proof;

  if (!isRecord(instructions) || !isRecord(proof)) {
    throw new Error("The deposit instruction snapshot is invalid.");
  }

  const method = readString(value.method);

  if (
    method !== DepositMethod.BANK_TRANSFER &&
    method !== DepositMethod.CRYPTO_USDT_TRC20
  ) {
    throw new Error("The deposit method is invalid.");
  }

  const lifecycleStatus = readString(
    value.lifecycleStatus,
  ) as DepositMetadata["lifecycleStatus"];

  if (!Object.values(DepositLifecycleStatus).includes(lifecycleStatus)) {
    throw new Error("The deposit lifecycle status is invalid.");
  }

  const parsedInstructions =
    method === DepositMethod.BANK_TRANSFER
      ? {
          method: DepositMethod.BANK_TRANSFER,
          bankName: readString(instructions.bankName),
          accountHolderName: readString(instructions.accountHolderName),
          iban: readString(instructions.iban),
          bic: readString(instructions.bic),
          paymentReference: readString(instructions.paymentReference),
          processingTime: readString(instructions.processingTime),
          instructions: readString(instructions.instructions),
          minimumAmount: readNumber(instructions.minimumAmount),
          maximumAmount: readNumber(instructions.maximumAmount),
        }
      : {
          method: DepositMethod.CRYPTO_USDT_TRC20,
          asset: "USDT" as const,
          network: "TRC20" as const,
          walletAddress: readString(instructions.walletAddress),
          amountUsdt: readNumber(instructions.amountUsdt),
          exchangeRate: readNumber(instructions.exchangeRate),
          exchangeRateProvider: readString(
            instructions.exchangeRateProvider,
          ),
          exchangeRateEffectiveAt: readString(
            instructions.exchangeRateEffectiveAt,
          ),
          confirmationTime: readString(instructions.confirmationTime),
          instructions: readString(instructions.instructions),
          warning: readString(instructions.warning),
          minimumAmount: readNumber(instructions.minimumAmount),
          maximumAmount: readNumber(instructions.maximumAmount),
        };

  return {
    version: DepositMetadataVersion,
    lifecycleStatus,
    method,
    instructions: parsedInstructions,
    proof: {
      status: readString(
        proof.status,
        DepositProofStatus.NOT_UPLOADED,
      ) as DepositMetadata["proof"]["status"],
      storagePath:
        typeof proof.storagePath === "string" ? proof.storagePath : null,
      fileName:
        typeof proof.fileName === "string" ? proof.fileName : null,
      mimeType:
        typeof proof.mimeType === "string" ? proof.mimeType : null,
      fileSizeBytes:
        typeof proof.fileSizeBytes === "number"
          ? proof.fileSizeBytes
          : null,
      uploadedAt:
        typeof proof.uploadedAt === "string" ? proof.uploadedAt : null,
    },
    expiresAt: readString(value.expiresAt),
    confirmedByCustomerAt:
      typeof value.confirmedByCustomerAt === "string"
        ? value.confirmedByCustomerAt
        : null,
    creditedAt:
      typeof value.creditedAt === "string" ? value.creditedAt : null,
  };
}

export function serializeDeposit(deposit: DepositRecord): DepositView {
  const metadata = parseDepositMetadata(deposit.metadata);

  return {
    id: deposit.id,
    publicId: deposit.publicId,
    reference: deposit.reference,
    accountId: deposit.accountId,
    amount: Number(deposit.amount.toString()),
    currency: "EUR",
    fee: Number(deposit.fee.toString()),
    prismaStatus: deposit.status,
    lifecycleStatus: metadata.lifecycleStatus,
    method: metadata.method,
    instructions: metadata.instructions,
    proof: metadata.proof,
    expiresAt: metadata.expiresAt,
    completedAt: deposit.completedAt?.toISOString() ?? null,
    failedAt: deposit.failedAt?.toISOString() ?? null,
    createdAt: deposit.createdAt.toISOString(),
    updatedAt: deposit.updatedAt.toISOString(),
  };
}

export function toJsonInput(
  metadata: DepositMetadata,
): Prisma.InputJsonValue {
  return metadata as unknown as Prisma.InputJsonValue;
}
