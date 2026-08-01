import type {
  AccountStatus,
  AccountType,
  TransactionDirection,
  TransactionStatus,
  TransactionType,
} from "@prisma/client";

export type AccountsPeriod =
  | "THIS_MONTH"
  | "LAST_MONTH"
  | "LAST_3_MONTHS"
  | "THIS_YEAR";

export type AccountKind =
  | "PRIMARY"
  | "SAVINGS"
  | "BUSINESS"
  | "SALARY"
  | "OTHER";

export type AccountShortcutIconName =
  | "add"
  | "limits"
  | "statements";

export type AccountQuickActionIconName =
  | "transfer"
  | "add"
  | "internal"
  | "cards";

export type AccountShortcut = {
  title: string;
  description: string;
  href: string;
  iconName: AccountShortcutIconName;
  iconBackgroundClassName: string;
};

export type AccountQuickAction = {
  title: string;
  description: string;
  href: string;
  iconName: AccountQuickActionIconName;
  iconBackgroundClassName: string;
};

export type AccountsTotals = {
  currency: string;
  totalBalance: string;
  availableBalance: string;
  blockedFunds: string;
  formattedTotalBalance: string;
  formattedAvailableBalance: string;
  formattedBlockedFunds: string;
};

export type AccountListItemData = {
  id: string;
  publicId: string;
  accountNumber: string;
  maskedAccountNumber: string;
  iban: string | null;
  maskedIban: string | null;
  normalizedIban: string | null;
  bic: string | null;
  bankCode: string | null;
  type: AccountType;
  kind: AccountKind;
  status: AccountStatus;
  currency: string;
  displayName: string;
  availableBalance: string;
  currentBalance: string;
  reservedBalance: string;
  formattedAvailableBalance: string;
  countryCode: string;
  openedAt: string | null;
  frozenAt: string | null;
  freezeReason: string | null;
  iconBackgroundClassName: string;
};

export type AccountOverviewMetricKind =
  | "INFLOW"
  | "OUTFLOW"
  | "NET";

export type AccountOverviewMetric = {
  kind: AccountOverviewMetricKind;
  label: string;
  amount: string;
  formattedAmount: string;
  comparisonPercentage: number | null;
  comparisonLabel: string | null;
};

export type AccountOverviewData = {
  currency: string;
  metrics: AccountOverviewMetric[];
};

export type AccountTransaction = {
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
  currency: string;
  formattedAmount: string;
  createdAt: string;
  formattedDate: string;
  accountId: string | null;
  accountPublicId: string | null;
  accountDisplayName: string;
};

export type AccountsPageData = {
  totals: AccountsTotals;
  accounts: AccountListItemData[];
  shortcuts: readonly AccountShortcut[];
  quickActions: readonly AccountQuickAction[];
  overview: AccountOverviewData;
  transactions: AccountTransaction[];
  period: AccountsPeriod;
  generatedAt: string;
};

export type AccountsPageDataInput = {
  userId: string;
  period?: AccountsPeriod;
  currency?: string;
  transactionLimit?: number;
  accountLimit?: number;
};

export type AccountsApiSuccessResponse = {
  success: true;
  data: AccountsPageData;
};

export type AccountsApiErrorResponse = {
  success: false;
  code: string;
  message: string;
};

export type AccountsApiResponse =
  | AccountsApiSuccessResponse
  | AccountsApiErrorResponse;

export class AccountsServiceError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(
    code: string,
    message: string,
    status = 400,
  ) {
    super(message);
    this.name = "AccountsServiceError";
    this.code = code;
    this.status = status;
  }
}
