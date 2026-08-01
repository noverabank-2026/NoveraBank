import { z } from "zod";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getWithdrawalLimitSnapshot,
} from "@/lib/withdraw/limits";
import {
  getWithdrawAccount,
} from "@/lib/withdraw/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const limitsQuerySchema = z.object({
  accountId: z.string().trim().min(1),
});

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const url = new URL(request.url);

    const parsed = limitsQuerySchema.safeParse({
      accountId: url.searchParams.get("accountId"),
    });

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "A valid source account is required.",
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

    const limits = await getWithdrawalLimitSnapshot({
      userId: user.id,
      accountId: account.id,
      countryCode: account.countryCode,
      currency: account.currency,
    });

    return createKycJsonResponse({
      success: true,
      account: {
        id: account.id,
        publicId: account.publicId,
        currency: account.currency,
      },
      limits,
    });
  } catch (error) {
    console.error("[WITHDRAW_LIMITS_GET_ERROR]", error);
    return handleKycRouteError(error);
  }
}
