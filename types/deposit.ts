import type {
  TransactionStatus,
} from "@prisma/client";

import type {
  DepositLifecycleStatus,
  DepositMethod,
} from "@/lib/deposits/enums";
import type {
  DepositInstructionSnapshot,
  DepositProofSnapshot,
  DepositView,
} from "@/lib/deposits/types";

export type DepositRecordView = DepositView;

export type DepositSummary = {
  id: string;
  publicId: string;
  reference: string;
  accountId: string;
  amount: number;
  currency: "EUR";
  fee: number;
  method: DepositMethod;
  lifecycleStatus: DepositLifecycleStatus;
  prismaStatus: TransactionStatus;
  expiresAt: string;
  completedAt: string | null;
  failedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DepositDetails = DepositSummary & {
  instructions: DepositInstructionSnapshot;
  proof: DepositProofSnapshot;
};

export type CreateDepositRequest = {
  accountId: string;
  method: DepositMethod;
  amount: number;
  currency: "EUR";
};

export type CreateDepositResponse = {
  success: boolean;
  deposit?: DepositDetails;
  message?: string;
  code?: string;
  fieldErrors?: Record<
    string,
    string[] | undefined
  >;
};

export type DepositResponse = {
  success: boolean;
  deposit?: DepositDetails;
  message?: string;
  code?: string;
};

export type CancelDepositRequest = {
  confirmed: true;
};

export type CancelDepositResponse = {
  success: boolean;
  deposit?: DepositDetails;
  message?: string;
  code?: string;
};
