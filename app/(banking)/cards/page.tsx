import type { Metadata } from "next";

import CardsContent from "@/components/cards/cards-content";
import {
  formatCardExpiry,
  formatCardMoney,
  getCardName,
  maskCardNumber,
} from "@/lib/cards/formatters";
import {
  requireKycUser,
} from "@/lib/kyc/server";
import {
  prisma,
} from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Cards | Novera Bank",
  description:
    "Manage your physical Novera cards and card payments.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function getStartOfCurrentMonth(): Date {
  const now = new Date();

  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      1,
      0,
      0,
      0,
      0,
    ),
  );
}

export default async function CardsPage() {
  const user = await requireKycUser();

  const startOfCurrentMonth =
    getStartOfCurrentMonth();

  const [
    cards,
    transactions,
    monthlyTransactions,
    unreadNotifications,
  ] = await Promise.all([
    /*
     * Only physical cards are displayed.
     *
     * Existing virtual cards remain in the database
     * for historical consistency, but they are not
     * shown on this page.
     */
    prisma.card.findMany({
      where: {
        userId: user.id,
        type: "PHYSICAL",
      },

      include: {
        account: true,
      },

      orderBy: {
        createdAt: "desc",
      },
    }),

    /*
     * Only transactions associated with the
     * customer's physical cards are loaded.
     */
    prisma.cardTransaction.findMany({
      where: {
        card: {
          userId: user.id,
          type: "PHYSICAL",
        },
      },

      orderBy: {
        createdAt: "desc",
      },

      take: 5,
    }),

    /*
     * Monthly spending is calculated only from
     * physical-card purchases.
     */
    prisma.cardTransaction.findMany({
      where: {
        card: {
          userId: user.id,
          type: "PHYSICAL",
        },

        type: "PURCHASE",

        createdAt: {
          gte: startOfCurrentMonth,
        },
      },

      select: {
        billingAmount: true,
        billingCurrency: true,
      },
    }),

    prisma.notification.count({
      where: {
        userId: user.id,
        type: "CARD",

        status: {
          in: [
            "QUEUED",
            "SENT",
            "DELIVERED",
          ],
        },

        readAt: null,
      },
    }),
  ]);

  const currency =
    cards[0]?.account.currency ??
    "EUR";

  /*
   * Several physical cards may be linked to the
   * same account. Each account balance must only
   * be counted once.
   */
  const uniqueAccounts =
    new Map<
      string,
      {
        availableBalance: number;
        currency: string;
      }
    >();

  for (const card of cards) {
    if (
      !uniqueAccounts.has(
        card.account.id,
      )
    ) {
      uniqueAccounts.set(
        card.account.id,
        {
          availableBalance:
            Number(
              card.account
                .availableBalance,
            ),

          currency:
            card.account.currency,
        },
      );
    }
  }

  const totalBalance =
    Array.from(
      uniqueAccounts.values(),
    ).reduce(
      (sum, account) =>
        sum +
        account.availableBalance,
      0,
    );

  const monthlySpend =
    monthlyTransactions.reduce(
      (sum, transaction) => {
        /*
         * The overview currently uses one display
         * currency. Transactions in another currency
         * are excluded until the FX conversion
         * service is connected.
         */
        if (
          transaction.billingCurrency !==
          currency
        ) {
          return sum;
        }

        return (
          sum +
          Number(
            transaction.billingAmount,
          )
        );
      },
      0,
    );

  const carouselCards =
    cards.map((card, index) => ({
      id: card.id,

      cardName:
        getCardName(
          card.type,
          card.network,
        ),

      network:
        card.network,

      tier:
        "Physical",

      maskedNumber:
        maskCardNumber(
          card.last4,
        ),

      expiry:
        formatCardExpiry(
          card.expiryMonth,
          card.expiryYear,
        ),

      cardholderName:
        card.cardholderName,

      theme:
        (
          index % 2 === 0
            ? "violet"
            : "black"
        ) as
          | "violet"
          | "black",

      contactlessEnabled:
        card.contactlessEnabled,
    }));

  const cardList =
    cards.map((card) => ({
      id: card.id,

      cardName:
        getCardName(
          card.type,
          card.network,
        ),

      maskedNumber:
        maskCardNumber(
          card.last4,
        ),

      type:
        card.type,

      status:
        card.status,

      formattedAmount:
        formatCardMoney(
          card.account
            .availableBalance
            .toString(),
          card.account.currency,
        ),

      amountLabel:
        "Available Balance",
    }));

  const recentTransactions =
    transactions.map(
      (transaction) => {
        const isCredit =
          transaction.type ===
          "REFUND";

        return {
          id:
            transaction.id,

          merchantName:
            transaction.merchantName ??
            "Card transaction",

          formattedDate:
            new Intl.DateTimeFormat(
              "en-US",
              {
                dateStyle:
                  "medium",

                timeStyle:
                  "short",
              },
            ).format(
              transaction.createdAt,
            ),

          formattedAmount: `${
            isCredit
              ? "+"
              : "-"
          }${formatCardMoney(
            transaction.billingAmount.toString(),
            transaction.billingCurrency,
          )}`,

          direction:
            (
              isCredit
                ? "CREDIT"
                : "DEBIT"
            ) as
              | "CREDIT"
              | "DEBIT",

          status:
            transaction.status,
        };
      },
    );

  return (
    <CardsContent
      data={{
        cards:
          carouselCards,

        cardList,

        overview: {
          formattedTotalBalance:
            formatCardMoney(
              totalBalance,
              currency,
            ),

          formattedTotalLimit:
            formatCardMoney(
              0,
              currency,
            ),

          formattedSpentThisMonth:
            formatCardMoney(
              monthlySpend,
              currency,
            ),

          formattedAvailableAmount:
            formatCardMoney(
              totalBalance,
              currency,
            ),
        },

        transactions:
          recentTransactions,

        unreadNotifications,
      }}
    />
  );
}