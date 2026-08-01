import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { getUserAccounts } from "@/lib/banking/account-queries";
import { formatIban } from "@/lib/banking/iban";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function serializeAccount(
  account: Awaited<
    ReturnType<typeof getUserAccounts>
  >[number],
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
 * GET /api/banking/accounts
 *
 * Returns every banking account belonging to the authenticated customer.
 */
export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();

    const accounts = await getUserAccounts(
      prisma,
      user.id,
    );

    return createKycJsonResponse({
      success: true,
      count: accounts.length,
      accounts: accounts.map(serializeAccount),
    });
  } catch (error) {
    console.error("[BANKING_ACCOUNTS_GET_ERROR]", error);
    return handleKycRouteError(error);
  }
}
