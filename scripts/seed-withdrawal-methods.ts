import {
  Prisma,
} from "@prisma/client";

import {
  DEFAULT_WITHDRAWAL_METHODS,
} from "../lib/withdraw/default-methods";
import { prisma } from "../lib/prisma";

type SeedSummary = {
  processed: number;
  created: number;
  updated: number;
  active: number;
};

async function seedWithdrawalMethods(): Promise<void> {
  console.log("");
  console.log(
    "Novera Bank — Withdrawal Methods Seed",
  );
  console.log(
    "======================================",
  );

  const summary: SeedSummary = {
    processed: 0,
    created: 0,
    updated: 0,
    active: 0,
  };

  for (
    const method of
    DEFAULT_WITHDRAWAL_METHODS
  ) {
    const existing =
      await prisma.withdrawalMethod.findUnique({
        where: {
          code: method.code,
        },
        select: {
          id: true,
        },
      });

    const data = {
      name: method.name,
      provider: method.provider,
      type: method.type,
      country: method.country,
      currency: method.currency,
      enabled: method.enabled,
      processingTimeMinutes:
        method.processingTimeMinutes,
      processingTimeDescription:
        method.processingTimeDescription,
      minimumAmount:
        method.minimumAmount,
      maximumAmount:
        method.maximumAmount,
      fixedFee: method.fixedFee,
      percentageFee:
        method.percentageFee,
      supportsInstantWithdrawal:
        method.supportsInstantWithdrawal,
      supportsRecurringWithdrawal:
        method.supportsRecurringWithdrawal,
      priority: method.priority,
      metadata:
        method.metadata as Prisma.InputJsonValue,
    };

    const saved =
      await prisma.withdrawalMethod.upsert({
        where: {
          code: method.code,
        },
        create: {
          code: method.code,
          ...data,
        },
        update: data,
        select: {
          id: true,
          code: true,
          name: true,
          enabled: true,
          currency: true,
          country: true,
        },
      });

    summary.processed += 1;

    if (existing) {
      summary.updated += 1;
    } else {
      summary.created += 1;
    }

    if (saved.enabled) {
      summary.active += 1;
    }

    console.log(
      `[READY] ${saved.name} (${saved.code}) — ${
        existing ? "updated" : "created"
      }`,
    );
  }

  console.log("");
  console.log("Seed completed");
  console.log("==============");
  console.log(
    `Methods processed: ${summary.processed}`,
  );
  console.log(
    `Methods created: ${summary.created}`,
  );
  console.log(
    `Methods updated: ${summary.updated}`,
  );
  console.log(
    `Active methods: ${summary.active}`,
  );
  console.log("");
}

async function main(): Promise<void> {
  try {
    await seedWithdrawalMethods();
  } catch (error: unknown) {
    console.error("");
    console.error(
      "Unable to seed withdrawal methods.",
    );
    console.error(
      error instanceof Error
        ? error.message
        : String(error),
    );

    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();
