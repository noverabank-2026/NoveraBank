import type {
  Metadata,
} from "next";
import {
  notFound,
} from "next/navigation";

import CardDetailsContent from "@/components/cards/details/card-details-content";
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
  title:
    "Card Details | Novera Bank",
  description:
    "View and manage your Novera Bank card.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type CardDetailsPageProps =
  Readonly<{
    params: Promise<{
      cardId: string;
    }>;
  }>;

function isUuid(
  value: string,
): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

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

export default async function CardDetailsPage({
  params,
}: CardDetailsPageProps) {
  const user =
    await requireKycUser();

  const {
    cardId,
  } = await params;

  const normalizedCardId =
    cardId.trim();

  if (!normalizedCardId) {
    notFound();
  }

  const cardWhere = isUuid(
    normalizedCardId,
  )
    ? {
        userId:
          user.id,

        OR: [
          {
            id:
              normalizedCardId,
          },
          {
            publicId:
              normalizedCardId,
          },
        ],
      }
    : {
        userId:
          user.id,

        id:
          normalizedCardId,
      };

  const startOfCurrentMonth =
    getStartOfCurrentMonth();

  const card =
    await prisma.card.findFirst({
      where:
        cardWhere,

      include: {
        account:
          true,

        limits: {
          where: {
            isActive:
              true,
          },
        },

        transactions: {
          orderBy: {
            createdAt:
              "desc",
          },

          take:
            20,
        },
      },
    });

  if (!card) {
    notFound();
  }

  const recentTransactions =
    card.transactions.slice(
      0,
      5,
    );

  const monthlyTransactions =
    card.transactions.filter(
      (transaction) =>
        transaction.createdAt >=
          startOfCurrentMonth &&
        transaction.type ===
          "PURCHASE",
    );

  const monthlySpend =
    monthlyTransactions.reduce(
      (
        total,
        transaction,
      ) =>
        total +
        Number(
          transaction.billingAmount,
        ),
      0,
    );

  const monthlyLimitRecord =
    card.limits.find(
      (limit) =>
        limit.period ===
        "MONTHLY",
    );

  const monthlyLimit =
    monthlyLimitRecord
      ? Number(
          monthlyLimitRecord.amount,
        )
      : 0;

  const availableLimit =
    monthlyLimit > 0
      ? Math.max(
          monthlyLimit -
            monthlySpend,
          0,
        )
      : 0;

  const formattedTransactions =
    recentTransactions.map(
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
            (isCredit
              ? "CREDIT"
              : "DEBIT") as
              | "CREDIT"
              | "DEBIT",

          status:
            transaction.status,
        };
      },
    );

  return (
    <CardDetailsContent
      data={{
        id:
          card.id,

        cardName:
          getCardName(
            card.type,
            card.network,
          ),

        cardType:
          card.type,

        network:
          card.network,

        status:
          card.status,

        locked:
          card.status ===
          "FROZEN",

        maskedNumber:
          maskCardNumber(
            card.last4,
          ),

        fullNumber:
          null,

        expiry:
          formatCardExpiry(
            card.expiryMonth,
            card.expiryYear,
          ),

        cvv:
          null,

        cardholderName:
          card.cardholderName,

        formattedBalance:
          formatCardMoney(
            card.account
              .availableBalance
              .toString(),
            card.account.currency,
          ),

        formattedAvailableBalance:
          formatCardMoney(
            card.account
              .availableBalance
              .toString(),
            card.account.currency,
          ),

        linkedAccount: {
          id:
            card.account.id,

          displayName:
            card.account
              .displayName ??
            "Novera Account",

          iban:
            card.account.iban,

          currency:
            card.account.currency,

          formattedAvailableBalance:
            formatCardMoney(
              card.account
                .availableBalance
                .toString(),
              card.account.currency,
            ),
        },

        spending: {
          formattedSpentThisMonth:
            formatCardMoney(
              monthlySpend,
              card.account.currency,
            ),

          formattedMonthlyLimit:
            formatCardMoney(
              monthlyLimit,
              card.account.currency,
            ),

          formattedAvailableLimit:
            formatCardMoney(
              availableLimit,
              card.account.currency,
            ),
        },

        transactions:
          formattedTransactions,
      }}
    />
  );
}