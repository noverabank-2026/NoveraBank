import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  listWithdrawalHistory,
} from "@/lib/withdraw/service";
import {
  withdrawalHistoryQuerySchema,
} from "@/lib/withdraw/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const url = new URL(request.url);

    const parsed =
      withdrawalHistoryQuerySchema.safeParse({
        cursor:
          url.searchParams.get("cursor") ??
          undefined,
        limit:
          url.searchParams.get("limit") ??
          undefined,
      });

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "The withdrawal history request is invalid.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const history =
      await listWithdrawalHistory({
        userId: authenticatedUser.id,
        cursor: parsed.data.cursor,
        limit: parsed.data.limit,
      });

    return createKycJsonResponse({
      success: true,

      /*
       * Kept for compatibility with the current
       * mobile withdrawal history page.
       */
      withdrawals: history.items,

      /*
       * Structured pagination payload for
       * current and future clients.
       */
      history,
    });
  } catch (error: unknown) {
    console.error(
      "[WITHDRAW_HISTORY_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}