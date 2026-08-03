import type { Prisma } from "@prisma/client";

import {
  calculateLoanProgress,
  formatLoanApplicationStatus,
  formatLoanStatus,
  formatLoanType,
} from "@/lib/loans/formatters";
import type {
  LoanApplicationMetadata,
  LoanApplicationRecord,
  LoanApplicationView,
  LoanRecord,
  LoanView,
} from "@/lib/loans/types";

function decimalToNumber(
  value: Prisma.Decimal | null,
): number | null {
  return value === null ? null : Number(value.toString());
}

function parseMetadata(
  value: Prisma.JsonValue | null,
): LoanApplicationMetadata | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as LoanApplicationMetadata;
}

export function serializeLoanApplication(
  application: LoanApplicationRecord,
): LoanApplicationView {
  return {
    id: application.id,
    publicId: application.publicId,
    type: application.type,
    typeLabel: formatLoanType(application.type),
    status: application.status,
    statusLabel: formatLoanApplicationStatus(application.status),
    requestedAmount: Number(application.requestedAmount.toString()),
    currency: application.currency,
    requestedTermMonths: application.requestedTermMonths,
    purpose: application.purpose,
    employmentStatus: application.employmentStatus,
    employerName: application.employerName,
    monthlyIncome: decimalToNumber(application.monthlyIncome),
    monthlyExpenses: decimalToNumber(application.monthlyExpenses),
    existingDebt: decimalToNumber(application.existingDebt),
    approvedAmount: decimalToNumber(application.approvedAmount),
    approvedInterestRate: decimalToNumber(
      application.approvedInterestRate,
    ),
    approvedTermMonths: application.approvedTermMonths,
    submittedAt: application.submittedAt?.toISOString() ?? null,
    reviewedAt: application.reviewedAt?.toISOString() ?? null,
    approvedAt: application.approvedAt?.toISOString() ?? null,
    rejectedAt: application.rejectedAt?.toISOString() ?? null,
    rejectionCode: application.rejectionCode,
    rejectionReason: application.rejectionReason,
    expiresAt: application.expiresAt?.toISOString() ?? null,
    metadata: parseMetadata(application.metadata),
    createdAt: application.createdAt.toISOString(),
    updatedAt: application.updatedAt.toISOString(),
    loan: application.loan,
  };
}

export function serializeLoan(loan: LoanRecord): LoanView {
  return {
    id: loan.id,
    publicId: loan.publicId,
    loanNumber: loan.loanNumber,
    type: loan.type,
    typeLabel: formatLoanType(loan.type),
    status: loan.status,
    statusLabel: formatLoanStatus(loan.status),
    principalAmount: Number(loan.principalAmount.toString()),
    outstandingPrincipal: Number(loan.outstandingPrincipal.toString()),
    currency: loan.currency,
    annualInterestRate: Number(loan.annualInterestRate.toString()),
    annualPercentageRate: decimalToNumber(loan.annualPercentageRate),
    termMonths: loan.termMonths,
    installmentAmount: Number(loan.installmentAmount.toString()),
    totalRepayable: Number(loan.totalRepayable.toString()),
    nextPaymentDate: loan.nextPaymentDate?.toISOString() ?? null,
    progressPercentage: calculateLoanProgress(
      Number(loan.principalAmount.toString()),
      Number(loan.outstandingPrincipal.toString()),
    ),
    createdAt: loan.createdAt.toISOString(),
    updatedAt: loan.updatedAt.toISOString(),
  };
}
