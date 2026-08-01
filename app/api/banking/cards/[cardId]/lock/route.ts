import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { lockCard } from "@/lib/cards/card-lock-service";
import { cardIdSchema, cardLockSchema } from "@/lib/cards/validation";

type Context = { params: Promise<{ cardId: string }> };

export async function POST(request: Request, context: Context): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { cardId } = await context.params;
    const id = cardIdSchema.safeParse(cardId);
    const body = cardLockSchema.safeParse(await request.json().catch(() => ({})));

    if (!id.success || !body.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_REQUEST", message: "Invalid lock request." }, 422);
    }

    const card = await lockCard({ userId: user.id, cardId: id.data, reason: body.data.reason });
    return createKycJsonResponse({ success: true, card: { id: card.id, status: card.status } });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
