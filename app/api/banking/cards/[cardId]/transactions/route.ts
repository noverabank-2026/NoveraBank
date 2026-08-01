import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { prisma } from "@/lib/prisma";
import { cardIdSchema, cardTransactionsQuerySchema } from "@/lib/cards/validation";
import { serializeCardTransaction } from "@/lib/cards/serializers";

type Context = { params: Promise<{ cardId: string }> };

export async function GET(request: Request, context: Context): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { cardId } = await context.params;
    const id = cardIdSchema.safeParse(cardId);
    const url = new URL(request.url);
    const query = cardTransactionsQuerySchema.safeParse({
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
    });

    if (!id.success || !query.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_REQUEST", message: "Invalid request." }, 422);
    }

    const card = await prisma.card.findFirst({
      where: { userId: user.id, OR: [{ id: id.data }, { publicId: id.data }] },
      select: { id: true },
    });

    if (!card) {
      return createKycJsonResponse({ success: false, code: "CARD_NOT_FOUND", message: "The card was not found." }, 404);
    }

    const { page, pageSize } = query.data;
    const where = { cardId: card.id };
    const [transactions, totalItems] = await Promise.all([
      prisma.cardTransaction.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
      }),
      prisma.cardTransaction.count({ where }),
    ]);

    return createKycJsonResponse({
      success: true,
      transactions: transactions.map(serializeCardTransaction),
      pagination: { page, pageSize, totalItems, totalPages: Math.max(1, Math.ceil(totalItems / pageSize)) },
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
