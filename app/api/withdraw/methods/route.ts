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

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const url = new URL(request.url);

    const parsed = withdrawMethodQuerySchema.safeParse({
      accountId: url.searchParams.get("accountId"),
      countryCode:
        url.searchParams.get("countryCode") ?? undefined,
      currency: url.searchParams.get("currency") ?? undefined,
    });

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "The withdrawal method request is invalid.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const account = await getWithdrawAccount(
      user.id,
      parsed.data.accountId,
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

    const countryCode =
      parsed.data.countryCode ?? account.countryCode;
    const currency =
      parsed.data.currency ?? account.currency;

    const methods = await getAvailableWithdrawalMethods({
      countryCode,
      currency,
    });

    return createKycJsonResponse({
      success: true,
      account: {
        id: account.id,
        publicId: account.publicId,
        currency: account.currency,
        countryCode: account.countryCode,
      },
      methods: methods.map((method) => ({
        ...method,
        description: getWithdrawalMethodDescription(
          method.type,
        ),
      })),
    });
  } catch (error) {
    console.error("[WITHDRAW_METHODS_GET_ERROR]", error);
    return handleKycRouteError(error);
  }
}
