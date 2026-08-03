import type {
  LoanApplicationStatus,
  LoanStatus,
  LoanType,
} from "@prisma/client";

export function normalizeLoanCurrency(value: string): string {
  return value.trim().toUpperCase();
}

export function normalizeLoanText(
  value: string | null | undefined,
): string | null {
  const normalized = value?.trim().replace(/\s+/g, " ") ?? "";
  return normalized || null;
}

export function formatLoanType(type: LoanType): string {
  const labels: Record<LoanType, string> = {
    PERSONAL: "Personal Loan",
    AUTO: "Car Loan",
    HOME: "Home Loan",
    BUSINESS: "Business Loan",
    CREDIT_LINE: "Credit Line",
  };

  return labels[type];
}

export function formatLoanApplicationStatus(
  status: LoanApplicationStatus,
): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatLoanStatus(status: LoanStatus): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatLoanMoney(
  value: number,
  currency: string,
  locale = "en-US",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function calculateLoanProgress(
  principalAmount: number,
  outstandingPrincipal: number,
): number {
  if (principalAmount <= 0) {
    return 0;
  }

  const paid = principalAmount - outstandingPrincipal;
  return Math.min(100, Math.max(0, (paid / principalAmount) * 100));
}
