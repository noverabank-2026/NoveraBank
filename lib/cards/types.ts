import type {
  CardNetwork,
  CardRequestStatus,
  CardStatus,
  CardTransactionStatus,
  CardTransactionType,
  CardType,
  DeliveryStatus,
  LimitPeriod,
} from "@prisma/client";

export type CardDisplayItem = {
  id: string;
  publicId: string;
  accountId: string;
  type: CardType;
  network: CardNetwork;
  status: CardStatus;
  last4: string;
  maskedNumber: string;
  cardholderName: string;
  expiry: string;
  cardName: string;
  currency: string;
  availableBalance: string;
  formattedAvailableBalance: string;
  contactlessEnabled: boolean;
  onlinePaymentsEnabled: boolean;
  cashWithdrawalsEnabled: boolean;
  internationalEnabled: boolean;
  frozen: boolean;
};

export type CardOverviewData = {
  totalBalance: string;
  totalLimit: string;
  spentThisMonth: string;
  availableAmount: string;
  currency: string;
  formattedTotalBalance: string;
  formattedTotalLimit: string;
  formattedSpentThisMonth: string;
  formattedAvailableAmount: string;
};

export type CardTransactionItem = {
  id: string;
  cardId: string;
  merchantName: string;
  type: CardTransactionType;
  status: CardTransactionStatus;
  amount: string;
  currency: string;
  formattedAmount: string;
  createdAt: string;
  formattedDate: string;
};

export type CardSettingsValues = {
  contactlessEnabled: boolean;
  onlinePaymentsEnabled: boolean;
  cashWithdrawalsEnabled: boolean;
  internationalEnabled: boolean;
};

export type CardLimitValue = {
  id?: string;
  limitType: string;
  period: LimitPeriod;
  amount: string;
  currency: string;
  isActive: boolean;
};

export type PhysicalCardOrderInput = {
  accountId: string;
  deliveryAddressId: string;
  cardholderName: string;
  network?: CardNetwork;
};

export type PhysicalCardOrderResult = {
  id: string;
  reference: string | null;
  status: CardRequestStatus;
  deliveryStatus: DeliveryStatus;
  requestedAt: string;
};

export type CardOrderTrackingData = {
  id: string;
  status: CardRequestStatus;
  deliveryStatus: DeliveryStatus;
  providerReference: string | null;
  trackingNumber: string | null;
  carrier: string | null;
  requestedAt: string;
  approvedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
};
