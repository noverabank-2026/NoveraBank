import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { prisma } from "@/lib/prisma";
import { cardTransactionsQuerySchema } from "@/lib/cards/validation";
import { serializeCardTransaction } from "@/lib/cards/serializers";

export async function GET(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const url = new URL(request.url);
    const parsed = cardTransactionsQuerySchema.safeParse({
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
    });

    if (!parsed.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_QUERY", message: "Invalid transaction query." }, 422);
    }

    const { page, pageSize } = parsed.data;
    const where = { card: { userId: user.id } };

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
      pagination: {
        page,
        pageSize,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
      },
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
