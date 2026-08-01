import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { prisma } from "@/lib/prisma";
import { serializeCard } from "@/lib/cards/serializers";
import { cardSelect } from "@/lib/cards/card-queries";

export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();
    const cards = await prisma.card.findMany({
      where: { userId: user.id },
      select: cardSelect,
      orderBy: { createdAt: "desc" },
    });

    return createKycJsonResponse({
      success: true,
      cards: cards.map(serializeCard),
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
