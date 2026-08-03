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

export const carLoanProduct =
  {
    code: LoanType.AUTO,
    slug: "car",
    name: "Car Loan",
    shortDescription:
      "For buying a new or used vehicle.",
    longDescription:
      "Flexible vehicle financing for eligible new and used cars with clear monthly repayment estimates.",
    icon: "CAR",
    accent: "BLUE",
    minimumAmount:
      LOAN_AMOUNT_LIMITS[
        LoanType.AUTO
      ].minimum,
    maximumAmount:
      LOAN_AMOUNT_LIMITS[
        LoanType.AUTO
      ].maximum,
    supportedCurrencies:
      LOAN_SUPPORTED_CURRENCIES,
    availableTerms:
      LOAN_ALLOWED_TERMS_BY_TYPE[
        LoanType.AUTO
      ],
    indicativeInterestRate:
      LOAN_DEFAULT_INTEREST_RATES[
        LoanType.AUTO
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
    displayOrder: 3,
  } satisfies LoanProductDefinition;
