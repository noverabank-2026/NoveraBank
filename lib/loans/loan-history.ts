import { Prisma } from "@prisma/client";

import type {
  LoanHistoryEvent,
} from "@/lib/loans/admin-types";
import { prisma } from "@/lib/prisma";

export type CreateLoanHistoryInput = {
  applicationId: string;
  decidedById?: string | null;
  decision: string;
  riskScore?: number | null;
  creditScore?: number | null;
  approvedAmount?: string | number | null;
  interestRate?: string | number | null;
  termMonths?: number | null;
  reason?: string | null;
  decisionData?: Prisma.InputJsonValue;
};

export async function createLoanHistoryEvent(
  input: CreateLoanHistoryInput,
  transaction?: Prisma.TransactionClient,
) {
  const client = transaction ?? prisma;

  return client.loanDecision.create({
    data: {
      applicationId: input.applicationId,
      decidedById: input.decidedById ?? null,
      decision: input.decision,
      riskScore: input.riskScore ?? null,
      creditScore: input.creditScore ?? null,
      approvedAmount:
        input.approvedAmount == null
          ? null
          : new Prisma.Decimal(input.approvedAmount),
      interestRate:
        input.interestRate == null
          ? null
          : new Prisma.Decimal(input.interestRate),
      termMonths: input.termMonths ?? null,
      reason: input.reason ?? null,
      decisionData:
        input.decisionData ?? Prisma.JsonNull,
    },
  });
}

export async function getLoanHistory(
  applicationId: string,
): Promise<LoanHistoryEvent[]> {
  const events = await prisma.loanDecision.findMany({
    where: {
      applicationId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return events.map((event) => ({
    id: event.id,
    applicationId: event.applicationId,
    decision: event.decision,
    decidedById: event.decidedById,
    riskScore: event.riskScore,
    creditScore: event.creditScore,
    approvedAmount:
      event.approvedAmount?.toString() ?? null,
    interestRate:
      event.interestRate?.toString() ?? null,
    termMonths: event.termMonths,
    reason: event.reason,
    decisionData: event.decisionData,
    createdAt: event.createdAt.toISOString(),
  }));
}