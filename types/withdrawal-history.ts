import type {
  WithdrawalComplianceStatus,
  WithdrawalMethodType,
  WithdrawalStatus,
} from "@prisma/client";

export type WithdrawalHistoryAccount = {
  displayName: string;
  iban: string | null;
};

export type WithdrawalHistoryMethod = {
  name: string;
  type: WithdrawalMethodType;
};

export type WithdrawalHistoryRecord = {
  id: string;
  publicId: string;
  reference: string;
  status: WithdrawalStatus;
  complianceStatus: WithdrawalComplianceStatus;
  amount: string;
  currency: string;
  fee: string;
  processingTime: number | null;
  method: WithdrawalHistoryMethod;
  account: WithdrawalHistoryAccount;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  failedAt: string | null;
  failureReason: string | null;
};

export type WithdrawalHistoryPage = {
  items: WithdrawalHistoryRecord[];
  nextCursor: string | null;
};

export type WithdrawalHistoryApiSuccessResponse = {
  success: true;
  withdrawals: WithdrawalHistoryRecord[];
  history: WithdrawalHistoryPage;
};

export type WithdrawalHistoryApiErrorResponse = {
  success: false;
  code?: string;
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type WithdrawalHistoryApiResponse =
  | WithdrawalHistoryApiSuccessResponse
  | WithdrawalHistoryApiErrorResponse;

export type WithdrawalHistoryQuery = {
  cursor?: string;
  limit?: number;
};
