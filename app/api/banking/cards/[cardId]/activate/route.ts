import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { activateCard } from "@/lib/cards/card-activation-service";
import { cardActivationSchema, cardIdSchema } from "@/lib/cards/validation";

type Context = { params: Promise<{ cardId: string }> };

export async function POST(request: Request, context: Context): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { cardId } = await context.params;
    const id = cardIdSchema.safeParse(cardId);
    const body = cardActivationSchema.safeParse(await request.json());

    if (!id.success || !body.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_REQUEST", message: "Invalid activation request." }, 422);
    }

    const card = await activateCard(user.id, id.data);
    return createKycJsonResponse({ success: true, card: { id: card.id, status: card.status } });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
