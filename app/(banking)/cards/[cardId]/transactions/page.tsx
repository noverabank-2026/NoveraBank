import { notFound } from "next/navigation";
import Link from "next/link";

import CardTransactionItem from "@/components/cards/card-transaction-item";
import { formatCardMoney } from "@/lib/cards/formatters";
import { prisma } from "@/lib/prisma";
import { requireKycUser } from "@/lib/kyc/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = Readonly<{ params: Promise<{ cardId: string }> }>;

export default async function CardTransactionsPage({ params }: Props) {
  const user = await requireKycUser();
  const { cardId } = await params;

  const card = await prisma.card.findFirst({
    where: { userId: user.id, OR: [{ id: cardId }, { publicId: cardId }] },
    select: { id: true },
  });

  if (!card) notFound();

  const transactions = await prisma.cardTransaction.findMany({
    where: { cardId: card.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <main className="min-h-screen bg-slate-50 px-5 pb-28 pt-8">
      <div className="mx-auto max-w-2xl">
        <Link href={`/cards/${card.id}`} className="text-sm font-bold text-violet-600">
          Back to card
        </Link>
        <h1 className="mt-5 text-3xl font-bold text-slate-950">Card Transactions</h1>

        <div className="mt-6 divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white px-5">
          {transactions.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">No card transactions yet.</p>
          ) : (
            transactions.map((transaction) => (
              <CardTransactionItem
                key={transaction.id}
                transaction={{
                  id: transaction.id,
                  merchantName: transaction.merchantName ?? "Card transaction",
                  formattedDate: new Intl.DateTimeFormat("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(transaction.createdAt),
                  formattedAmount: `${transaction.type === "REFUND" ? "+" : "-"}${formatCardMoney(
                    transaction.billingAmount.toString(),
                    transaction.billingCurrency,
                  )}`,
                  direction: transaction.type === "REFUND" ? "CREDIT" : "DEBIT",
                  status: transaction.status,
                }}
              />
            ))
          )}
        </div>
      </div>
    </main>
  );
}
