import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { unlockCard } from "@/lib/cards/card-lock-service";
import { cardIdSchema } from "@/lib/cards/validation";

type Context = { params: Promise<{ cardId: string }> };

export async function POST(_request: Request, context: Context): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { cardId } = await context.params;
    const id = cardIdSchema.safeParse(cardId);

    if (!id.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_CARD_ID", message: "Invalid card identifier." }, 422);
    }

    const card = await unlockCard({ userId: user.id, cardId: id.data });
    return createKycJsonResponse({ success: true, card: { id: card.id, status: card.status } });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
