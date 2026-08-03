import {
  LoanApplicationStatus,
  LoanInstallmentStatus,
  LoanStatus,
  LoanType,
} from "@prisma/client";

export {
  LoanApplicationStatus,
  LoanInstallmentStatus,
  LoanStatus,
  LoanType,
};

export const CUSTOMER_LOAN_TYPES = [
  LoanType.PERSONAL,
  LoanType.HOME,
  LoanType.AUTO,
  LoanType.BUSINESS,
] as const;

export const ACTIVE_LOAN_STATUSES = [
  LoanStatus.PENDING_DISBURSEMENT,
  LoanStatus.ACTIVE,
  LoanStatus.DELINQUENT,
  LoanStatus.RESTRUCTURED,
] as const;

export const PENDING_APPLICATION_STATUSES = [
  LoanApplicationStatus.DRAFT,
  LoanApplicationStatus.SUBMITTED,
  LoanApplicationStatus.UNDER_REVIEW,
  LoanApplicationStatus.MORE_INFORMATION_REQUIRED,
] as const;
