import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  NOVERA_DEFAULT_CURRENCY,
} from "@/lib/banking/constants";
import {
  getPrimaryAccountByUserId,
} from "@/lib/banking/account-queries";
import { formatIban } from "@/lib/banking/iban";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function serializePrimaryAccount(
  account: NonNullable<
    Awaited<
      ReturnType<typeof getPrimaryAccountByUserId>
    >
  >,
) {
  return {
    ...account,
    iban: account.iban
      ? formatIban(account.iban)
      : null,
    availableBalance:
      account.availableBalance.toString(),
    currentBalance:
      account.currentBalance.toString(),
    reservedBalance:
      account.reservedBalance.toString(),
  };
}

/**
 * GET /api/banking/accounts/primary
 *
 * Returns the authenticated customer's primary EUR current account.
 */
export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();

    const account = await getPrimaryAccountByUserId(
      prisma,
      user.id,
      NOVERA_DEFAULT_CURRENCY,
    );

    if (!account) {
      return createKycJsonResponse(
        {
          success: false,
          code: "PRIMARY_ACCOUNT_NOT_FOUND",
          message:
            "No primary Novera account has been created for this customer.",
        },
        404,
      );
    }

    return createKycJsonResponse({
      success: true,
      account: serializePrimaryAccount(account),
    });
  } catch (error) {
    console.error(
      "[BANKING_PRIMARY_ACCOUNT_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
