import type {
  LoanInstallmentStatus,
} from "@prisma/client";

export function calculateOutstandingAmount({
  principalAmount,
  totalPrincipalPaid,
}: {
  principalAmount: number;
  totalPrincipalPaid: number;
}): number {
  return Math.max(
    0,
    Number(
      (
        principalAmount -
        totalPrincipalPaid
      ).toFixed(2),
    ),
  );
}

export function calculateRepaymentProgress({
  principalAmount,
  outstandingPrincipal,
}: {
  principalAmount: number;
  outstandingPrincipal: number;
}): number {
  if (principalAmount <= 0) {
    return 0;
  }

  return Number(
    Math.min(
      100,
      Math.max(
        0,
        ((principalAmount -
          outstandingPrincipal) /
          principalAmount) *
          100,
      ),
    ).toFixed(2),
  );
}

export function resolveInstallmentStatus({
  totalDue,
  amountPaid,
  dueDate,
}: {
  totalDue: number;
  amountPaid: number;
  dueDate: Date;
}): LoanInstallmentStatus {
  if (amountPaid >= totalDue) {
    return "PAID";
  }

  if (amountPaid > 0) {
    return "PARTIALLY_PAID";
  }

  if (dueDate.getTime() < Date.now()) {
    return "LATE";
  }

  return "SCHEDULED";
}
