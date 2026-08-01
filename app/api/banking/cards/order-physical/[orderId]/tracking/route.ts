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
    });

    if (!order) {
      return createKycJsonResponse({ success: false, code: "CARD_ORDER_NOT_FOUND", message: "The card order was not found." }, 404);
    }

    return createKycJsonResponse({
      success: true,
      tracking: {
        orderId: order.id,
        reference: order.providerReference ?? order.id,
        status: order.status,
        carrierName: order.carrier,
        trackingNumber: order.trackingNumber,
        estimatedDelivery: null,
        events: [
          {
            id: `${order.id}-requested`,
            status: "PENDING",
            title: "Request received",
            description: "Novera Bank received your physical card request.",
            occurredAt: order.requestedAt.toISOString(),
            formattedDate: new Intl.DateTimeFormat("en-US", {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(order.requestedAt),
          },
        ],
      },
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
