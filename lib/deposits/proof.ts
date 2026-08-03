import {
  Prisma,
  TransactionStatus,
} from "@prisma/client";

import {
  DepositLifecycleStatus,
  DepositProofStatus,
} from "@/lib/deposits/enums";
import {
  getDepositById,
} from "@/lib/deposits/queries";
import {
  parseDepositMetadata,
  serializeDeposit,
  toJsonInput,
} from "@/lib/deposits/serializers";
import type {
  DepositProofPayload,
} from "@/lib/deposits/validation";
import { prisma } from "@/lib/prisma";

export async function attachDepositProof({
  userId,
  depositId,
  proof,
}: {
  userId: string;
  depositId: string;
  proof: DepositProofPayload;
}) {
  const deposit =
    await getDepositById({
      userId,
      depositId,
    });

  if (!deposit) {
    throw new Error(
      "The deposit request was not found.",
    );
  }

  const metadata =
    parseDepositMetadata(
      deposit.metadata,
    );

  if (
    metadata.lifecycleStatus ===
      DepositLifecycleStatus.CREDITED ||
    metadata.lifecycleStatus ===
      DepositLifecycleStatus.REJECTED ||
    metadata.lifecycleStatus ===
      DepositLifecycleStatus.CANCELLED ||
    metadata.lifecycleStatus ===
      DepositLifecycleStatus.EXPIRED
  ) {
    throw new Error(
      "A payment proof can no longer be added to this deposit request.",
    );
  }

  const now = new Date();

  const updatedMetadata = {
    ...metadata,
    proof: {
      status:
        DepositProofStatus.UPLOADED,
      storagePath:
        proof.storagePath,
      fileName: proof.fileName,
      mimeType: proof.mimeType,
      fileSizeBytes:
        proof.fileSizeBytes,
      uploadedAt:
        now.toISOString(),
    },
  };

  const updated =
    await prisma.deposit.update({
      where: {
        id: deposit.id,
      },
      data: {
        metadata:
          toJsonInput(
            updatedMetadata,
          ),
        updatedAt: now,
      },
    });

  return serializeDeposit(updated);
}

export async function submitDepositProof({
  userId,
  depositId,
}: {
  userId: string;
  depositId: string;
}) {
  const deposit =
    await getDepositById({
      userId,
      depositId,
    });

  if (!deposit) {
    throw new Error(
      "The deposit request was not found.",
    );
  }

  const metadata =
    parseDepositMetadata(
      deposit.metadata,
    );

  if (
    metadata.proof.status !==
      DepositProofStatus.UPLOADED ||
    !metadata.proof.storagePath
  ) {
    throw new Error(
      "Upload a valid payment proof before confirming the deposit.",
    );
  }

  if (
    metadata.lifecycleStatus !==
      DepositLifecycleStatus.AWAITING_PAYMENT &&
    metadata.lifecycleStatus !==
      DepositLifecycleStatus.CREATED
  ) {
    throw new Error(
      "This deposit request cannot be confirmed in its current status.",
    );
  }

  const now = new Date();

  const updatedMetadata = {
    ...metadata,
    lifecycleStatus:
      DepositLifecycleStatus.PROOF_SUBMITTED,
    confirmedByCustomerAt:
      now.toISOString(),
  };

  const updated =
    await prisma.deposit.update({
      where: {
        id: deposit.id,
      },
      data: {
        status:
          TransactionStatus.PENDING,
        metadata:
          toJsonInput(
            updatedMetadata,
          ),
      },
    });

  return serializeDeposit(updated);
}
