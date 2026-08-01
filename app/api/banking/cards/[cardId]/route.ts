import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { getCardDetails } from "@/lib/cards/card-details-service";
import { cardIdSchema } from "@/lib/cards/validation";

type Context = { params: Promise<{ cardId: string }> };

export async function GET(_request: Request, context: Context): Promise<Response> {
  try {
    const user = await requireKycUser();
    const params = await context.params;
    const parsed = cardIdSchema.safeParse(params.cardId);

    if (!parsed.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_CARD_ID", message: "Invalid card identifier." }, 422);
    }

    const details = await getCardDetails(user.id, parsed.data);
    return createKycJsonResponse({ success: true, ...details });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
