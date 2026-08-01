import type {
  WithdrawalMethodType,
} from "@prisma/client";

import {
  WITHDRAWAL_METHOD_DESCRIPTIONS,
  WITHDRAWAL_METHOD_LABELS,
  WITHDRAWAL_METHOD_ORDER,
  WITHDRAWAL_METHOD_PROCESSING_LABELS,
} from "@/lib/withdraw/constants";
import type { WithdrawMethod } from "@/lib/withdraw/types";
import { prisma } from "@/lib/prisma";

export async function getAvailableWithdrawalMethods({
  countryCode,
  currency,
}: {
  countryCode: string;
  currency: string;
}): Promise<WithdrawMethod[]> {
  const methods = await prisma.withdrawalMethod.findMany({
    where: {
      enabled: true,
      AND: [
        {
          OR: [{ country: null }, { country: countryCode }],
        },
        {
          OR: [{ currency: null }, { currency }],
        },
      ],
    },
    orderBy: [{ priority: "asc" }, { name: "asc" }],
    select: {
      id: true,
      publicId: true,
      code: true,
      name: true,
      provider: true,
      type: true,
      enabled: true,
      country: true,
      currency: true,
      processingTimeMinutes: true,
      processingTimeDescription: true,
      minimumAmount: true,
      maximumAmount: true,
      fixedFee: true,
      percentageFee: true,
      supportsInstantWithdrawal: true,
      priority: true,
    },
  });

  return methods
    .map((method) => ({
      id: method.id,
      publicId: method.publicId,
      code: method.code,
      name:
        method.name ||
        WITHDRAWAL_METHOD_LABELS[method.type],
      provider: method.provider,
      type: method.type,
      enabled: method.enabled,
      country: method.country,
      currency: method.currency,
      processingTimeMinutes:
        method.processingTimeMinutes,
      processingTimeDescription:
        method.processingTimeDescription ||
        WITHDRAWAL_METHOD_PROCESSING_LABELS[method.type],
      minimumAmount: method.minimumAmount.toString(),
      maximumAmount: method.maximumAmount?.toString() ?? null,
      fixedFee: method.fixedFee.toString(),
      percentageFee: method.percentageFee.toString(),
      supportsInstantWithdrawal:
        method.supportsInstantWithdrawal,
      priority: method.priority,
    }))
    .sort(
      (left, right) =>
        WITHDRAWAL_METHOD_ORDER.indexOf(left.type) -
        WITHDRAWAL_METHOD_ORDER.indexOf(right.type),
    );
}

export function getWithdrawalMethodDescription(
  type: WithdrawalMethodType,
): string {
  return WITHDRAWAL_METHOD_DESCRIPTIONS[type];
}
