import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { prisma } from "@/lib/prisma";
import { cardIdSchema } from "@/lib/cards/validation";
import { z } from "zod";
import { Prisma } from "@prisma/client";

const inputSchema = z.object({
  dailyPurchaseLimit: z.string(),
  monthlyPurchaseLimit: z.string(),
  dailyAtmLimit: z.string(),
  monthlyAtmLimit: z.string(),
  singleTransactionLimit: z.string(),
  currency: z.string().length(3),
});

type Context = { params: Promise<{ cardId: string }> };

export async function PATCH(request: Request, context: Context): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { cardId } = await context.params;
    const id = cardIdSchema.safeParse(cardId);
    const body = inputSchema.safeParse(await request.json());

    if (!id.success || !body.success) {
      return createKycJsonResponse({ success: false, code: "INVALID_REQUEST", message: "Invalid card limits." }, 422);
    }

    const card = await prisma.card.findFirst({
      where: { userId: user.id, OR: [{ id: id.data }, { publicId: id.data }] },
      select: { id: true },
    });

    if (!card) {
      return createKycJsonResponse({ success: false, code: "CARD_NOT_FOUND", message: "The card was not found." }, 404);
    }

    const definitions = [
      ["PURCHASE", "DAILY", body.data.dailyPurchaseLimit],
      ["PURCHASE", "MONTHLY", body.data.monthlyPurchaseLimit],
      ["CASH_WITHDRAWAL", "DAILY", body.data.dailyAtmLimit],
      ["CASH_WITHDRAWAL", "MONTHLY", body.data.monthlyAtmLimit],
      ["SINGLE_TRANSACTION", "PER_TRANSACTION", body.data.singleTransactionLimit],
    ] as const;

    await prisma.$transaction(
      definitions.map(([limitType, period, amount]) =>
        prisma.cardLimit.upsert({
          where: {
            cardId_limitType_period_currency: {
              cardId: card.id,
              limitType,
              period,
              currency: body.data.currency.toUpperCase(),
            },
          },
          update: { amount: new Prisma.Decimal(amount), isActive: true },
          create: {
            cardId: card.id,
            limitType,
            period,
            currency: body.data.currency.toUpperCase(),
            amount: new Prisma.Decimal(amount),
            isActive: true,
          },
        }),
      ),
    );

    return createKycJsonResponse({ success: true, limits: body.data });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
