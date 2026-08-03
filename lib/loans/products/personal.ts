import {
  LoanType,
} from "@prisma/client";

import {
  LOAN_ALLOWED_TERMS_BY_TYPE,
  LOAN_AMOUNT_LIMITS,
  LOAN_BALANCE_REQUIREMENT_MESSAGE,
  LOAN_DEFAULT_INTEREST_RATES,
  LOAN_SUPPORTED_CURRENCIES,
} from "@/lib/loans/constants";

export type LoanProductAccent =
  | "PURPLE"
  | "VIOLET"
  | "BLUE"
  | "GREEN";

export type LoanProductIcon =
  | "USER"
  | "HOME"
  | "CAR"
  | "BRIEFCASE";

export type LoanProductDefinition = {
  code: LoanType;
  slug: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  icon: LoanProductIcon;
  accent: LoanProductAccent;
  minimumAmount: number;
  maximumAmount: number;
  supportedCurrencies:
    readonly (typeof LOAN_SUPPORTED_CURRENCIES)[number][];
  availableTerms: readonly number[];
  indicativeInterestRate: number;
  requiresDocuments: boolean;
  requiresIncomeProof: boolean;
  requiresEmploymentInformation: boolean;
  requiresKyc: boolean;
  allowsEarlyRepayment: boolean;
  balanceRequirementInformationalOnly: true;
  balanceRequirementRate: number;
  balanceRequirementMessage: string;
  enabled: boolean;
  displayOrder: number;
};

export const personalLoanProduct =
  {
    code: LoanType.PERSONAL,
    slug: "personal",
    name: "Personal Loan",
    shortDescription:
      "For personal expenses and everyday needs.",
    longDescription:
      "Flexible financing for travel, education, medical costs, home improvements and other eligible personal expenses.",
    icon: "USER",
    accent: "PURPLE",
    minimumAmount:
      LOAN_AMOUNT_LIMITS[
        LoanType.PERSONAL
      ].minimum,
    maximumAmount:
      LOAN_AMOUNT_LIMITS[
        LoanType.PERSONAL
      ].maximum,
    supportedCurrencies:
      LOAN_SUPPORTED_CURRENCIES,
    availableTerms:
      LOAN_ALLOWED_TERMS_BY_TYPE[
        LoanType.PERSONAL
      ],
    indicativeInterestRate:
      LOAN_DEFAULT_INTEREST_RATES[
        LoanType.PERSONAL
      ],
    requiresDocuments: true,
    requiresIncomeProof: true,
    requiresEmploymentInformation: true,
    requiresKyc: true,
    allowsEarlyRepayment: true,
    balanceRequirementInformationalOnly:
      true,
    balanceRequirementRate: 0.1,
    balanceRequirementMessage:
      LOAN_BALANCE_REQUIREMENT_MESSAGE,
    enabled: true,
    displayOrder: 1,
  } satisfies LoanProductDefinition;
