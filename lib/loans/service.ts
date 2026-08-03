import {
  LoanApplicationStatus,
  type LoanStatus,
  Prisma,
} from "@prisma/client";

import {
  LOAN_BALANCE_REQUIREMENT_RATE,
  LOAN_DEFAULT_INTEREST_RATES,
} from "@/lib/loans/constants";
import { ACTIVE_LOAN_STATUSES } from "@/lib/loans/enums";
import {
  normalizeLoanCurrency,
  normalizeLoanText,
} from "@/lib/loans/formatters";
import {
  getPrimaryLoanAccountBalance,
  getUserLoanApplicationById,
  getUserLoanApplications,
  getUserLoanById,
  getUserLoans,
} from "@/lib/loans/queries";
import {
  serializeLoan,
  serializeLoanApplication,
} from "@/lib/loans/serializers";
import {
  loanApplicationListSelect,
  type CreateLoanApplicationInput,
  type LoanApplicationMetadata,
  type LoanListResult,
  type LoanSummaryView,
  type LoanView,
} from "@/lib/loans/types";
import { prisma } from "@/lib/prisma";

function toDecimal(
  value: number | null | undefined,
): Prisma.Decimal | null {
  return value == null ? null : new Prisma.Decimal(value);
}

export function calculateIndicativeBalanceRequirement(
  requestedAmount: number,
): number {
  return Number(
    (requestedAmount * LOAN_BALANCE_REQUIREMENT_RATE).toFixed(2),
  );
}

export function calculateEstimatedMonthlyPayment({
  principal,
  annualInterestRate,
  termMonths,
}: {
  principal: number;
  annualInterestRate: number;
  termMonths: number;
}): number {
  if (
    principal <= 0 ||
    annualInterestRate < 0 ||
    termMonths <= 0
  ) {
    return 0;
  }

  const monthlyRate = annualInterestRate / 100 / 12;

  if (monthlyRate === 0) {
    return Number((principal / termMonths).toFixed(2));
  }

  const factor = Math.pow(1 + monthlyRate, termMonths);
  const payment =
    (principal * monthlyRate * factor) / (factor - 1);

  return Number(payment.toFixed(2));
}

export async function createLoanApplication({
  userId,
  input,
}: {
  userId: string;
  input: CreateLoanApplicationInput;
}) {
  const now = new Date();
  const estimatedInterestRate =
    LOAN_DEFAULT_INTEREST_RATES[input.type];
  const estimatedMonthlyPayment =
    calculateEstimatedMonthlyPayment({
      principal: input.requestedAmount,
      annualInterestRate: estimatedInterestRate,
      termMonths: input.requestedTermMonths,
    });
  const indicativeBalanceRequirement =
    calculateIndicativeBalanceRequirement(input.requestedAmount);

  const metadata: LoanApplicationMetadata = {
    preferredRepaymentDay: input.preferredRepaymentDay ?? null,
    termsAcceptedAt: now.toISOString(),
    indicativeBalanceRequirement,
    balanceRequirementRate: LOAN_BALANCE_REQUIREMENT_RATE,
    estimatedInterestRate,
    estimatedMonthlyPayment,
    estimatedTotalRepayment: Number(
      (estimatedMonthlyPayment * input.requestedTermMonths).toFixed(2),
    ),
    source: "CUSTOMER_MOBILE_APP",
  };

  const application = await prisma.loanApplication.create({
    data: {
      userId,
      type: input.type,
      status: LoanApplicationStatus.SUBMITTED,
      requestedAmount: new Prisma.Decimal(input.requestedAmount),
      currency: normalizeLoanCurrency(input.currency),
      requestedTermMonths: input.requestedTermMonths,
      purpose: normalizeLoanText(input.purpose),
      employmentStatus: normalizeLoanText(input.employmentStatus),
      employerName: normalizeLoanText(input.employerName),
      monthlyIncome: toDecimal(input.monthlyIncome),
      monthlyExpenses: toDecimal(input.monthlyExpenses),
      existingDebt: toDecimal(input.existingDebt),
      submittedAt: now,
      metadata: metadata as Prisma.InputJsonValue,
    },
    select: loanApplicationListSelect,
  });

  return serializeLoanApplication(application);
}

export async function listCustomerLoans({
  userId,
}: {
  userId: string;
}): Promise<LoanListResult> {
  const [loans, applications] = await Promise.all([
    getUserLoans({ userId, limit: 100 }),
    getUserLoanApplications({ userId, limit: 100 }),
  ]);

  const serializedLoans = loans.map(serializeLoan);
  const serializedApplications = applications.map(
    serializeLoanApplication,
  );

  const activeLoans = serializedLoans.filter((loan) =>
    (ACTIVE_LOAN_STATUSES as readonly LoanStatus[]).includes(
      loan.status,
    ),
  );

  const totalLoanBalance = activeLoans.reduce(
    (total, loan) => total + loan.outstandingPrincipal,
    0,
  );

  const averageInterestRate =
    activeLoans.length > 0
      ? activeLoans.reduce(
          (total, loan) => total + loan.annualInterestRate,
          0,
        ) / activeLoans.length
      : 0;

  const nextLoan = activeLoans
    .filter((loan) => loan.nextPaymentDate !== null)
    .sort((left, right) =>
      String(left.nextPaymentDate).localeCompare(
        String(right.nextPaymentDate),
      ),
    )[0] ?? null;

  const summary: LoanSummaryView = {
    totalLoanBalance,
    activeLoans: activeLoans.length,
    averageInterestRate: Number(averageInterestRate.toFixed(2)),
    nextPaymentAmount: nextLoan?.installmentAmount ?? null,
    nextPaymentDate: nextLoan?.nextPaymentDate ?? null,
    currency:
      activeLoans[0]?.currency ??
      serializedApplications[0]?.currency ??
      "EUR",
  };

  return {
    loans: serializedLoans,
    applications: serializedApplications,
    summary,
  };
}

export async function getCustomerLoan({
  userId,
  loanId,
}: {
  userId: string;
  loanId: string;
}): Promise<LoanView | null> {
  const loan = await getUserLoanById({ userId, loanId });
  return loan ? serializeLoan(loan) : null;
}

export async function getCustomerLoanApplication({
  userId,
  applicationId,
}: {
  userId: string;
  applicationId: string;
}) {
  const application = await getUserLoanApplicationById({
    userId,
    applicationId,
  });

  return application
    ? serializeLoanApplication(application)
    : null;
}

export async function getLoanBalanceRequirement({
  userId,
  requestedAmount,
  currency,
}: {
  userId: string;
  requestedAmount: number;
  currency: string;
}) {
  const account = await getPrimaryLoanAccountBalance(userId);
  const requiredBalance =
    calculateIndicativeBalanceRequirement(requestedAmount);

  const availableBalance =
    account &&
    account.currency === normalizeLoanCurrency(currency)
      ? Number(account.availableBalance.toString())
      : 0;

  return {
    requiredBalance,
    availableBalance,
    requirementMet: availableBalance >= requiredBalance,
    informationalOnly: true,
  };
}
