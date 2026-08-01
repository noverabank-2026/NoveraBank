import type { CardRecord } from "@/lib/cards/card-queries";
import {
  formatCardExpiry,
  formatCardMoney,
  getCardName,
  maskCardNumber,
} from "@/lib/cards/formatters";
import type {
  CardDisplayItem,
  CardLimitValue,
  CardTransactionItem,
} from "@/lib/cards/types";

export function serializeCard(card: CardRecord): CardDisplayItem {
  return {
    id: card.id,
    publicId: card.publicId,
    accountId: card.accountId,
    type: card.type,
    network: card.network,
    status: card.status,
    last4: card.last4,
    maskedNumber: maskCardNumber(card.last4),
    cardholderName: card.cardholderName,
    expiry: formatCardExpiry(card.expiryMonth, card.expiryYear),
    cardName: getCardName(card.type, card.network),
    currency: card.account.currency,
    availableBalance: card.account.availableBalance.toString(),
    formattedAvailableBalance: formatCardMoney(
      card.account.availableBalance.toString(),
      card.account.currency,
    ),
    contactlessEnabled: card.contactlessEnabled,
    onlinePaymentsEnabled: card.onlinePaymentsEnabled,
    cashWithdrawalsEnabled: card.cashWithdrawalsEnabled,
    internationalEnabled: card.internationalEnabled,
    frozen: card.status === "FROZEN" || card.frozenAt !== null,
  };
}

export function serializeCardLimit(limit: {
  id: string;
  limitType: string;
  period: CardLimitValue["period"];
  amount: { toString(): string };
  currency: string;
  isActive: boolean;
}): CardLimitValue {
  return {
    id: limit.id,
    limitType: limit.limitType,
    period: limit.period,
    amount: limit.amount.toString(),
    currency: limit.currency,
    isActive: limit.isActive,
  };
}

export function serializeCardTransaction(transaction: {
  id: string;
  cardId: string;
  merchantName: string | null;
  type: CardTransactionItem["type"];
  status: CardTransactionItem["status"];
  billingAmount: { toString(): string };
  billingCurrency: string;
  createdAt: Date;
}): CardTransactionItem {
  return {
    id: transaction.id,
    cardId: transaction.cardId,
    merchantName: transaction.merchantName ?? "Card transaction",
    type: transaction.type,
    status: transaction.status,
    amount: transaction.billingAmount.toString(),
    currency: transaction.billingCurrency,
    formattedAmount: formatCardMoney(
      transaction.billingAmount.toString(),
      transaction.billingCurrency,
    ),
    createdAt: transaction.createdAt.toISOString(),
    formattedDate: new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(transaction.createdAt),
  };
}
