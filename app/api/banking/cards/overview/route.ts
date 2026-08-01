import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { prisma } from "@/lib/prisma";
import { formatCardMoney } from "@/lib/cards/formatters";

export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();
    const cards = await prisma.card.findMany({
      where: { userId: user.id },
      include: { account: true, transactions: true, limits: { where: { isActive: true } } },
    });

    const currency = cards[0]?.account.currency ?? "EUR";
    const totalBalance = cards.reduce((sum, card) => sum + Number(card.account.availableBalance), 0);
    const totalLimit = cards.flatMap((card) => card.limits).reduce((sum, limit) => sum + Number(limit.amount), 0);
    const spentThisMonth = cards
      .flatMap((card) => card.transactions)
      .filter((transaction) => transaction.type === "PURCHASE")
      .reduce((sum, transaction) => sum + Number(transaction.billingAmount), 0);

    return createKycJsonResponse({
      success: true,
      overview: {
        totalBalance: String(totalBalance),
        totalLimit: String(totalLimit),
        spentThisMonth: String(spentThisMonth),
        availableAmount: String(Math.max(totalLimit - spentThisMonth, 0)),
        currency,
        formattedTotalBalance: formatCardMoney(totalBalance, currency),
        formattedTotalLimit: formatCardMoney(totalLimit, currency),
        formattedSpentThisMonth: formatCardMoney(spentThisMonth, currency),
        formattedAvailableAmount: formatCardMoney(Math.max(totalLimit - spentThisMonth, 0), currency),
      },
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
