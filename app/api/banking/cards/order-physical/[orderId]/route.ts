import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ orderId: string }> };

export async function GET(_request: Request, context: Context): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { orderId } = await context.params;

    const order = await prisma.physicalCardRequest.findFirst({
      where: { id: orderId, userId: user.id },
      include: { card: true, deliveryAddress: true },
    });

    if (!order) {
      return createKycJsonResponse({ success: false, code: "CARD_ORDER_NOT_FOUND", message: "The card order was not found." }, 404);
    }

    return createKycJsonResponse({ success: true, order });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
