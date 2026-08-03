import type {
  Prisma,
  WithdrawalMethodType,
} from "@prisma/client";

import {
  WITHDRAWAL_METHOD_DESCRIPTIONS,
  WITHDRAWAL_METHOD_ORDER,
  WITHDRAWAL_METHOD_PROCESSING_LABELS,
} from "@/lib/withdraw/constants";
import type { WithdrawMethod } from "@/lib/withdraw/types";
import { prisma } from "@/lib/prisma";

const withdrawalMethodSelect = {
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
  supportsRecurringWithdrawal: true,
  priority: true,
  metadata: true,
} satisfies Prisma.WithdrawalMethodSelect;

type WithdrawalMethodRecord =
  Prisma.WithdrawalMethodGetPayload<{
    select: typeof withdrawalMethodSelect;
  }>;

function serializeMetadata(
  metadata: Prisma.JsonValue | null,
): Record<string, unknown> | null {
  if (
    metadata &&
    typeof metadata === "object" &&
    !Array.isArray(metadata)
  ) {
    return metadata as Record<string, unknown>;
  }

  return null;
}

function serializeWithdrawalMethod(
  method: WithdrawalMethodRecord,
): WithdrawMethod {
  return {
    id: method.id,
    publicId: method.publicId,
    code: method.code,
    name: method.name,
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
    minimumAmount:
      method.minimumAmount.toString(),
    maximumAmount:
      method.maximumAmount?.toString() ?? null,
    fixedFee: method.fixedFee.toString(),
    percentageFee:
      method.percentageFee.toString(),
    supportsInstantWithdrawal:
      method.supportsInstantWithdrawal,
    supportsRecurringWithdrawal:
      method.supportsRecurringWithdrawal,
    priority: method.priority,
    metadata: serializeMetadata(method.metadata),
  };
}

export async function getAvailableWithdrawalMethods({
  countryCode,
  currency,
}: {
  countryCode: string;
  currency: string;
}): Promise<WithdrawMethod[]> {
  const normalizedCountry =
    countryCode.trim().toUpperCase();
  const normalizedCurrency =
    currency.trim().toUpperCase();

  const methods =
    await prisma.withdrawalMethod.findMany({
      where: {
        enabled: true,
        AND: [
          {
            OR: [
              { country: null },
              { country: normalizedCountry },
            ],
          },
          {
            OR: [
              { currency: null },
              { currency: normalizedCurrency },
            ],
          },
        ],
      },
      orderBy: [
        { priority: "asc" },
        { name: "asc" },
      ],
      select: withdrawalMethodSelect,
    });

  return methods
    .map(serializeWithdrawalMethod)
    .sort((left, right) => {
      const leftIndex =
        WITHDRAWAL_METHOD_ORDER.indexOf(left.type);
      const rightIndex =
        WITHDRAWAL_METHOD_ORDER.indexOf(right.type);

      if (leftIndex !== rightIndex) {
        return leftIndex - rightIndex;
      }

      return left.priority - right.priority;
    });
}

export async function getWithdrawalMethodById(
  methodId: string,
): Promise<WithdrawMethod | null> {
  const method =
    await prisma.withdrawalMethod.findUnique({
      where: {
        id: methodId,
      },
      select: withdrawalMethodSelect,
    });

  return method
    ? serializeWithdrawalMethod(method)
    : null;
}

export async function getWithdrawalMethodByCode(
  code: string,
): Promise<WithdrawMethod | null> {
  const method =
    await prisma.withdrawalMethod.findUnique({
      where: {
        code: code.trim().toUpperCase(),
      },
      select: withdrawalMethodSelect,
    });

  return method
    ? serializeWithdrawalMethod(method)
    : null;
}

export function getWithdrawalMethodDescription(
  type: WithdrawalMethodType,
): string {
  return WITHDRAWAL_METHOD_DESCRIPTIONS[type];
}
