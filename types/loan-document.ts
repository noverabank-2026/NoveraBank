import type {
  DocumentStatus,
  Prisma,
} from "@prisma/client";

export const loanDocumentCoreSelect = {
  id: true,
  applicationId: true,
  type: true,
  storagePath: true,
  fileName: true,
  mimeType: true,
  status: true,
  rejectionReason: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.LoanDocumentSelect;

export type LoanDocumentRecord =
  Prisma.LoanDocumentGetPayload<{
    select: typeof loanDocumentCoreSelect;
  }>;

export type LoanDocumentUploadInput = {
  applicationId: string;
  type: string;
  storagePath: string;
  fileName?: string | null;
  mimeType?: string | null;
};

export type LoanDocumentView = {
  id: string;
  applicationId: string;
  type: string;
  storagePath: string;
  fileName: string | null;
  mimeType: string | null;
  status: DocumentStatus;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LoanDocumentsResponse = {
  success: boolean;
  documents: LoanDocumentView[];
  message?: string;
};
