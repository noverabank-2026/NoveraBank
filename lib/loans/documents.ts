import type {
  DocumentStatus,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

export async function listLoanApplicationDocuments({
  userId,
  applicationId,
}: {
  userId: string;
  applicationId: string;
}) {
  return prisma.loanDocument.findMany({
    where: {
      applicationId,
      application: {
        userId,
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function createLoanDocument({
  userId,
  applicationId,
  type,
  storagePath,
  fileName,
  mimeType,
}: {
  userId: string;
  applicationId: string;
  type: string;
  storagePath: string;
  fileName?: string | null;
  mimeType?: string | null;
}) {
  const application =
    await prisma.loanApplication.findFirst({
      where: {
        id: applicationId,
        userId,
      },
      select: {
        id: true,
      },
    });

  if (!application) {
    throw new Error(
      "The loan application was not found.",
    );
  }

  return prisma.loanDocument.create({
    data: {
      applicationId,
      type: type.trim().toUpperCase(),
      storagePath,
      fileName:
        fileName?.trim() || null,
      mimeType:
        mimeType?.trim() || null,
    },
  });
}

export async function updateLoanDocumentStatus({
  documentId,
  status,
  rejectionReason,
}: {
  documentId: string;
  status: DocumentStatus;
  rejectionReason?: string | null;
}) {
  return prisma.loanDocument.update({
    where: {
      id: documentId,
    },
    data: {
      status,
      rejectionReason:
        rejectionReason?.trim() || null,
    },
  });
}
