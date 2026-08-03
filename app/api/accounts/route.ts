import {
  AccountStatus,
} from "@prisma/client";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const SUPPORTED_CURRENCY =
  "EUR";

function normalizeCurrency(
  value: string | null,
): string | undefined {
  const normalized =
    value
      ?.trim()
      .toUpperCase();

  if (!normalized) {
    return undefined;
  }

  return normalized;
}

function decimalToNumber(
  value: {
    toString(): string;
  },
): number {
  const parsed = Number(
    value.toString(),
  );

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

export async function GET(
  request: Request,
): Promise<Response> {
  try {
    const user =
      await requireKycUser();

    const url =
      new URL(request.url);

    const requestedCurrency =
      normalizeCurrency(
        url.searchParams.get(
          "currency",
        ),
      );

    if (
      requestedCurrency &&
      requestedCurrency !==
        SUPPORTED_CURRENCY
    ) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "UNSUPPORTED_CURRENCY",
          message:
            "Only EUR accounts are supported.",
        },
        422,
      );
    }

    const accounts =
      await prisma.account.findMany({
        where: {
          userId: user.id,

          currency:
            requestedCurrency ??
            SUPPORTED_CURRENCY,

          status:
            AccountStatus.ACTIVE,
        },

        orderBy: [
          {
            openedAt: "asc",
          },
          {
            createdAt: "asc",
          },
        ],

        select: {
          id: true,
          publicId: true,
          accountNumber: true,
          iban: true,
          normalizedIban: true,
          bankCode: true,
          bic: true,
          type: true,
          ownershipType: true,
          status: true,
          currency: true,
          displayName: true,
          availableBalance: true,
          currentBalance: true,
          reservedBalance: true,
          overdraftLimit: true,
          countryCode: true,
          openedAt: true,
          frozenAt: true,
          closedAt: true,
          createdAt: true,
          updatedAt: true,
        },
      });

    return createKycJsonResponse({
      success: true,

      accounts:
        accounts.map(
          (account) => ({
            id: account.id,

            publicId:
              account.publicId,

            accountNumber:
              account.accountNumber,

            iban:
              account.iban,

            normalizedIban:
              account.normalizedIban,

            bankCode:
              account.bankCode,

            bic:
              account.bic,

            type:
              account.type,

            ownershipType:
              account.ownershipType,

            status:
              account.status,

            currency:
              account.currency,

            displayName:
              account.displayName ??
              "Novera EUR Account",

            availableBalance:
              decimalToNumber(
                account.availableBalance,
              ),

            currentBalance:
              decimalToNumber(
                account.currentBalance,
              ),

            reservedBalance:
              decimalToNumber(
                account.reservedBalance,
              ),

            overdraftLimit:
              decimalToNumber(
                account.overdraftLimit,
              ),

            countryCode:
              account.countryCode,

            openedAt:
              account.openedAt
                ?.toISOString() ??
              null,

            frozenAt:
              account.frozenAt
                ?.toISOString() ??
              null,

            closedAt:
              account.closedAt
                ?.toISOString() ??
              null,

            createdAt:
              account.createdAt.toISOString(),

            updatedAt:
              account.updatedAt.toISOString(),
          }),
        ),
    });
  } catch (error: unknown) {
    console.error(
      "[ACCOUNTS_GET_ERROR]",
      error,
    );

    return handleKycRouteError(
      error,
    );
  }
}