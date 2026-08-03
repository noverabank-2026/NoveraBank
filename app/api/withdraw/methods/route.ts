import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getAvailableWithdrawalMethods,
  getWithdrawalMethodDescription,
} from "@/lib/withdraw/methods";
import { getWithdrawAccount } from "@/lib/withdraw/queries";
import { withdrawMethodQuerySchema } from "@/lib/withdraw/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * GET /api/withdraw/methods
 *
 * Returns the withdrawal methods available for one of the
 * authenticated customer's active accounts.
 *
 * Required query parameter:
 * - accountId
 *
 * Optional query parameters:
 * - countryCode
 * - currency
 *
 * The optional values are checked against the real account data.
 * The account remains the authoritative source.
 */
export async function GET(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser = await requireKycUser();
    const url = new URL(request.url);

    const parsedQuery =
      withdrawMethodQuerySchema.safeParse({
        accountId:
          url.searchParams.get("accountId") ??
          undefined,
        countryCode:
          url.searchParams.get("countryCode") ??
          undefined,
        currency:
          url.searchParams.get("currency") ??
          undefined,
      });

    if (!parsedQuery.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "The withdrawal method request is invalid.",
          fieldErrors:
            parsedQuery.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const account = await getWithdrawAccount(
      authenticatedUser.id,
      parsedQuery.data.accountId,
    );

    if (!account) {
      return createKycJsonResponse(
        {
          success: false,
          code: "ACCOUNT_NOT_FOUND",
          message:
            "The selected source account was not found or is unavailable.",
        },
        404,
      );
    }

    const accountCountryCode =
      account.countryCode.trim().toUpperCase();

    const accountCurrency =
      account.currency.trim().toUpperCase();

    /*
     * Do not allow URL parameters to override the real country
     * or currency attached to the customer's account.
     */
    if (
      parsedQuery.data.countryCode &&
      parsedQuery.data.countryCode !==
        accountCountryCode
    ) {
      return createKycJsonResponse(
        {
          success: false,
          code: "COUNTRY_MISMATCH",
          message:
            "The requested country does not match the selected account.",
        },
        422,
      );
    }

    if (
      parsedQuery.data.currency &&
      parsedQuery.data.currency !== accountCurrency
    ) {
      return createKycJsonResponse(
        {
          success: false,
          code: "CURRENCY_MISMATCH",
          message:
            "The requested currency does not match the selected account.",
        },
        422,
      );
    }

    const methods =
      await getAvailableWithdrawalMethods({
        countryCode: accountCountryCode,
        currency: accountCurrency,
      });

    return createKycJsonResponse({
      success: true,
      account: {
        id: account.id,
        publicId: account.publicId,
        displayName:
          account.displayName ||
          "Novera Main Account",
        currency: accountCurrency,
        countryCode: accountCountryCode,
        availableBalance:
          account.availableBalance.toString(),
      },
      methods: methods.map((method) => ({
        ...method,
        description:
          getWithdrawalMethodDescription(
            method.type,
          ),
      })),
    });
  } catch (error: unknown) {
    console.error(
      "[WITHDRAW_METHODS_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}