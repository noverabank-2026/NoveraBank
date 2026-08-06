// lib/analytics/types.ts

export interface AnalyticsSummary {
  totalBalance: number;
  availableBalance: number;
  currentBalance: number;
  reservedBalance: number;

  totalTransactions: number;
  incomingTransactions: number;
  outgoingTransactions: number;
  pendingTransactions: number;
  failedTransactions: number;

  totalMoneyIn: number;
  totalMoneyOut: number;
  totalFees: number;

  activeCards: number;
  frozenCards: number;

  activeLoans: number;
  outstandingLoanBalance: number;
}

export interface AnalyticsTransaction {
  id: string;
  reference: string;

  type: string;
  status: string;
  direction: string;

  amount: number;
  feeAmount: number;
  currency: string;

  description: string | null;
  merchantName: string | null;

  createdAt: string;
  completedAt: string | null;
}

export interface AnalyticsAccount {
  id: string;

  iban: string | null;

  displayName: string | null;

  currency: string;

  availableBalance: number;
  currentBalance: number;
  reservedBalance: number;
}

export interface AnalyticsCard {
  id: string;

  last4: string;

  status: string;

  network: string;

  type: string;
}

export interface AnalyticsLoan {
  id: string;

  status: string;

  principalAmount: number;

  outstandingPrincipal: number;

  currency: string;

  nextPaymentDate: string | null;
}

export interface AnalyticsResponse {
  summary: AnalyticsSummary;

  accounts: AnalyticsAccount[];

  recentTransactions: AnalyticsTransaction[];

  cards: AnalyticsCard[];

  loans: AnalyticsLoan[];
}