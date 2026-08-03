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
import type {
  LoanProductDefinition,
} from "@/lib/loans/products/personal";

export const businessLoanProduct =
  {
    code: LoanType.BUSINESS,
    slug: "business",
    name: "Business Loan",
    shortDescription:
      "For growing and supporting your business.",
    longDescription:
      "Business financing for eligible equipment purchases, expansion, working capital and other approved commercial needs.",
    icon: "BRIEFCASE",
    accent: "GREEN",
    minimumAmount:
      LOAN_AMOUNT_LIMITS[
        LoanType.BUSINESS
      ].minimum,
    maximumAmount:
      LOAN_AMOUNT_LIMITS[
        LoanType.BUSINESS
      ].maximum,
    supportedCurrencies:
      LOAN_SUPPORTED_CURRENCIES,
    availableTerms:
      LOAN_ALLOWED_TERMS_BY_TYPE[
        LoanType.BUSINESS
      ],
    indicativeInterestRate:
      LOAN_DEFAULT_INTEREST_RATES[
        LoanType.BUSINESS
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
    displayOrder: 4,
  } satisfies LoanProductDefinition;
