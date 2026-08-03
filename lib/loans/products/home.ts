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

export const homeLoanProduct =
  {
    code: LoanType.HOME,
    slug: "home",
    name: "Home Loan",
    shortDescription:
      "For buying, building or renovating your home.",
    longDescription:
      "Long-term financing for eligible residential property purchases, construction projects and major home renovations.",
    icon: "HOME",
    accent: "VIOLET",
    minimumAmount:
      LOAN_AMOUNT_LIMITS[
        LoanType.HOME
      ].minimum,
    maximumAmount:
      LOAN_AMOUNT_LIMITS[
        LoanType.HOME
      ].maximum,
    supportedCurrencies:
      LOAN_SUPPORTED_CURRENCIES,
    availableTerms:
      LOAN_ALLOWED_TERMS_BY_TYPE[
        LoanType.HOME
      ],
    indicativeInterestRate:
      LOAN_DEFAULT_INTEREST_RATES[
        LoanType.HOME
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
    displayOrder: 2,
  } satisfies LoanProductDefinition;
