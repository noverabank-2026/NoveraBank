import {
  Prisma,
} from "@prisma/client";

import {
  calculateLoanPayment,
} from "@/lib/loans/calculator";
import {
  annualRateToMonthlyRate,
} from "@/lib/loans/interest";

export type GeneratedInstallment = {
  installmentNumber: number;
  dueDate: Date;
  principalDue: number;
  interestDue: number;
  feeDue: number;
  totalDue: number;
};

function addMonths(
  date: Date,
  months: number,
): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

export function generateLoanSchedule({
  principal,
  annualInterestRate,
  termMonths,
  firstPaymentDate,
}: {
  principal: number;
  annualInterestRate: number;
  termMonths: number;
  firstPaymentDate: Date;
}): GeneratedInstallment[] {
  const calculation =
    calculateLoanPayment({
      principal,
      annualInterestRate,
      termMonths,
    });

  const monthlyRate =
    annualRateToMonthlyRate(
      annualInterestRate,
    );

  let balance = principal;
  const installments: GeneratedInstallment[] =
    [];

  for (
    let installmentNumber = 1;
    installmentNumber <= termMonths;
    installmentNumber += 1
  ) {
    const interestDue =
      balance * monthlyRate;

    let principalDue =
      calculation.monthlyPayment -
      interestDue;

    if (installmentNumber === termMonths) {
      principalDue = balance;
    }

    const totalDue =
      principalDue + interestDue;

    installments.push({
      installmentNumber,
      dueDate: addMonths(
        firstPaymentDate,
        installmentNumber - 1,
      ),
      principalDue:
        Number(principalDue.toFixed(2)),
      interestDue:
        Number(interestDue.toFixed(2)),
      feeDue: 0,
      totalDue:
        Number(totalDue.toFixed(2)),
    });

    balance = Math.max(
      0,
      balance - principalDue,
    );
  }

  return installments;
}

export async function persistLoanSchedule({
  transaction,
  loanId,
  installments,
}: {
  transaction: Prisma.TransactionClient;
  loanId: string;
  installments: GeneratedInstallment[];
}): Promise<void> {
  await transaction.loanInstallment.createMany({
    data: installments.map(
      (installment) => ({
        loanId,
        installmentNumber:
          installment.installmentNumber,
        dueDate: installment.dueDate,
        principalDue:
          new Prisma.Decimal(
            installment.principalDue,
          ),
        interestDue:
          new Prisma.Decimal(
            installment.interestDue,
          ),
        feeDue:
          new Prisma.Decimal(
            installment.feeDue,
          ),
        totalDue:
          new Prisma.Decimal(
            installment.totalDue,
          ),
      }),
    ),
  });
}
