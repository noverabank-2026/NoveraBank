import type {
  Prisma,
} from "@prisma/client";

import type {
  AdminDepositDetails,
  AdminDepositListItem,
  AdminDepositMetadata,
  AdminDepositMethod,
  AdminDepositProof,
} from "./types";
import type {
  AdminDepositRecord,
} from "./queries";

const EMPTY_PROOF: AdminDepositProof = {
  status: "NOT_UPLOADED",
  storagePath: null,
  fileName: null,
  mimeType: null,
  fileSizeBytes: null,
  uploadedAt: null,
};

function isObject(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function readString(
  value: unknown,
): string | null {
  return typeof value === "string"
    ? value
    : null;
}

function readNumber(
  value: unknown,
): number | null {
  return typeof value === "number" &&
    Number.isFinite(value)
    ? value
    : null;
}

function parseMethod(
  value: unknown,
): AdminDepositMethod {
  if (
    value === "BANK_TRANSFER" ||
    value === "CRYPTO_USDT_TRC20"
  ) {
    return value;
  }

  return "UNKNOWN";
}

function parseProofStatus(
  value: unknown,
): AdminDepositProof["status"] {
  if (
    value === "UPLOADED" ||
    value === "VERIFIED" ||
    value === "REJECTED"
  ) {
    return value;
  }

  return "NOT_UPLOADED";
}

export function parseAdminDepositMetadata(
  value: Prisma.JsonValue | null,
): AdminDepositMetadata {
  if (!isObject(value)) {
    return {
      proof: EMPTY_PROOF,
    };
  }

  const proofValue = isObject(
    value.proof,
  )
    ? value.proof
    : {};

  const proof: AdminDepositProof = {
    status: parseProofStatus(
      proofValue.status,
    ),
    storagePath: readString(
      proofValue.storagePath,
    ),
    fileName: readString(
      proofValue.fileName,
    ),
    mimeType: readString(
      proofValue.mimeType,
    ),
    fileSizeBytes: readNumber(
      proofValue.fileSizeBytes,
    ),
    uploadedAt: readString(
      proofValue.uploadedAt,
    ),
  };

  return {
    ...value,
    method: parseMethod(value.method),
    proof,
    expiresAt: readString(
      value.expiresAt,
    ),
    confirmedByCustomerAt:
      readString(
        value.confirmedByCustomerAt,
      ),
    creditedAt: readString(
      value.creditedAt,
    ),
  } as AdminDepositMetadata;
}

function serializeCustomer(
  deposit: AdminDepositRecord,
) {
  const fullName =
    `${deposit.user.firstName} ${deposit.user.lastName}`.trim();

  return {
    id: deposit.user.id,
    publicId: deposit.user.publicId,
    firstName: deposit.user.firstName,
    lastName: deposit.user.lastName,
    fullName,
    email: deposit.user.email,
    phone: deposit.user.phone,
    countryCode:
      deposit.user.countryCode,
  };
}

function resolveMethod(
  deposit: AdminDepositRecord,
  metadata: AdminDepositMetadata,
): AdminDepositMethod {
  const code =
    deposit.paymentMethod?.code;

  if (
    code === "BANK_TRANSFER" ||
    code === "CRYPTO_USDT_TRC20"
  ) {
    return code;
  }

  return metadata.method ??
    "UNKNOWN";
}

export function serializeAdminDepositListItem(
  deposit: AdminDepositRecord,
): AdminDepositListItem {
  const metadata =
    parseAdminDepositMetadata(
      deposit.metadata,
    );

  const amount = Number(
    deposit.amount,
  );

  const fee = Number(deposit.fee);

  return {
    id: deposit.id,
    publicId: deposit.publicId,
    reference: deposit.reference,
    amount,
    fee,
    netAmount: amount - fee,
    currency: deposit.currency,
    status: deposit.status,
    failureReason:
      deposit.failureReason,
    createdAt:
      deposit.createdAt.toISOString(),
    updatedAt:
      deposit.updatedAt.toISOString(),
    completedAt: deposit.completedAt
      ? deposit.completedAt.toISOString()
      : null,
    failedAt: deposit.failedAt
      ? deposit.failedAt.toISOString()
      : null,
    confirmedByCustomerAt:
      metadata.confirmedByCustomerAt ??
      null,
    proof: metadata.proof,
    customer:
      serializeCustomer(deposit),
    account: {
      id: deposit.account.id,
      publicId:
        deposit.account.publicId,
      displayName:
        deposit.account.displayName,
      accountNumber:
        deposit.account.accountNumber,
      iban: deposit.account.iban,
      currency:
        deposit.account.currency,
    },
    paymentMethod: {
      id:
        deposit.paymentMethod?.id ??
        null,
      publicId:
        deposit.paymentMethod
          ?.publicId ?? null,
      code:
        deposit.paymentMethod?.code ??
        null,
      displayName:
        deposit.paymentMethod
          ?.displayName ?? null,
      method: resolveMethod(
        deposit,
        metadata,
      ),
    },
  };
}

export function serializeAdminDepositDetails(
  deposit: AdminDepositRecord,
): AdminDepositDetails {
  const listItem =
    serializeAdminDepositListItem(
      deposit,
    );

  const metadata =
    parseAdminDepositMetadata(
      deposit.metadata,
    );

  return {
    ...listItem,
    account: {
      ...listItem.account,
      status: deposit.account.status,
      availableBalance: Number(
        deposit.account.availableBalance,
      ),
      currentBalance: Number(
        deposit.account.currentBalance,
      ),
    },
    provider: {
      id: deposit.provider?.id ?? null,
      publicId:
        deposit.provider?.publicId ??
        null,
      code:
        deposit.provider?.code ?? null,
      name:
        deposit.provider?.name ?? null,
    },
    providerReference:
      deposit.providerReference,
    transaction: deposit.transaction
      ? {
          id: deposit.transaction.id,
          publicId:
            deposit.transaction.publicId,
          reference:
            deposit.transaction.reference,
          status:
            deposit.transaction.status,
          completedAt:
            deposit.transaction
              .completedAt
              ?.toISOString() ?? null,
        }
      : null,
    metadata,
  };
}
