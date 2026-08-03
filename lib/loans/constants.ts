import type { LoanType } from "@prisma/client";

export const LOAN_BALANCE_REQUIREMENT_RATE = 0.1;

export const LOAN_BALANCE_REQUIREMENT_MESSAGE =
  "Important: To access approved loan funds, your Novera account may need to hold at least 10% of the requested loan amount.";

export const LOAN_SUPPORTED_CURRENCIES = [
  "EUR",
  "USD",
  "GBP",
  "CHF",
  "CAD",
  "AUD",
  "JPY",
] as const;

export const LOAN_EMPLOYMENT_STATUSES = [
  "EMPLOYED",
  "SELF_EMPLOYED",
  "BUSINESS_OWNER",
  "CONTRACTOR",
  "RETIRED",
  "STUDENT",
  "UNEMPLOYED",
  "OTHER",
] as const;

export const LOAN_ALLOWED_TERMS_BY_TYPE: Record<
  LoanType,
  readonly number[]
> = {
  PERSONAL: [6, 12, 18, 24, 36, 48, 60],
  AUTO: [12, 24, 36, 48, 60, 72, 84],
  HOME: [60, 120, 180, 240, 300, 360],
  BUSINESS: [12, 24, 36, 48, 60, 84, 120],
  CREDIT_LINE: [12, 24, 36],
};

export const LOAN_AMOUNT_LIMITS: Record<
  LoanType,
  {
    minimum: number;
    maximum: number;
  }
> = {
  PERSONAL: { minimum: 500, maximum: 50_000 },
  AUTO: { minimum: 2_000, maximum: 100_000 },
  HOME: { minimum: 10_000, maximum: 500_000 },
  BUSINESS: { minimum: 5_000, maximum: 1_000_000 },
  CREDIT_LINE: { minimum: 500, maximum: 50_000 },
};

export const LOAN_DEFAULT_INTEREST_RATES: Record<
  LoanType,
  number
> = {
  PERSONAL: 7.5,
  AUTO: 6.25,
  HOME: 4.5,
  BUSINESS: 8.5,
  CREDIT_LINE: 9.5,
};

export const LOAN_APPLICATION_PAGE_SIZE = 20;
export const LOAN_LIST_PAGE_SIZE = 20;
export const LOAN_MAX_PURPOSE_LENGTH = 2_000;
export const LOAN_MAX_EMPLOYER_NAME_LENGTH = 160;
