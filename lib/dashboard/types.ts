import type {
  AccountStatus,
  AccountType,
  CardNetwork,
  CardStatus,
  CardType,
  KycStatus,
  TransactionDirection,
  TransactionStatus,
  TransactionType,
  UserStatus,
} from "@prisma/client";

export type DashboardUser = {
  id: string;
  publicId: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  fullName: string;
  email: string;
  status: UserStatus;
  avatarUrl: string | null;
};

export type DashboardAccount = {
  id: string;
  publicId: string;
  accountNumber: string;
  maskedAccountNumber: string;
  iban: string | null;
  normalizedIban: string | null;
  bankCode: string;
  bic: string | null;
  type: AccountType;
  status: AccountStatus;
  currency: string;
  currencyLabel: string;
  displayName: string;
  availableBalance: string;
  currentBalance: string;
  reservedBalance: string;
  countryCode: string;
  openedAt: string | null;
  createdAt: string;
};

export type DashboardTransaction = {
  id: string;
  publicId: string;
  reference: string;
  label: string;
  description: string | null;
  merchantName: string | null;
  type: TransactionType;
  status: TransactionStatus;
  direction: TransactionDirection;
  amount: string;
  signedAmount: string;
  formattedAmount: string;
  currency: string;
  createdAt: string;
  formattedDate: string;
};

export type DashboardCard = {
  id: string;
  publicId: string;
  type: CardType;
  network: CardNetwork;
  status: CardStatus;
  last4: string;
  cardholderName: string;
  expiryMonth: number;
  expiryYear: number;
  isFrozen: boolean;
};

export type DashboardNotificationSummary = {
  unreadCount: number;
};

export type DashboardKycSummary = {
  status: KycStatus;
  verified: boolean;
};

export type DashboardTotals = {
  totalBalance: string;
  availableBalance: string;
  reservedBalance: string;
  formattedTotalBalance: string;
  formattedAvailableBalance: string;
  currency: string;
};

export type DashboardData = {
  user: DashboardUser;
  primaryAccount: DashboardAccount | null;
  accounts: DashboardAccount[];
  transactions: DashboardTransaction[];
  cards: DashboardCard[];
  notifications: DashboardNotificationSummary;
  kyc: DashboardKycSummary;
  totals: DashboardTotals;
  generatedAt: string;
};

export type DashboardApiSuccessResponse = {
  success: true;
  data: DashboardData;
};

export type DashboardApiErrorResponse = {
  success: false;
  code: string;
  message: string;
};

export type DashboardApiResponse =
  | DashboardApiSuccessResponse
  | DashboardApiErrorResponse;

export type GetDashboardDataInput = {
  userId: string;
  ensurePrimaryAccount?: boolean;
  transactionLimit?: number;
  accountLimit?: number;
  cardLimit?: number;
};
