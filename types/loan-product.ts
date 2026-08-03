import type {
  LoanType,
} from "@prisma/client";

import type {
  LoanProductAccent,
  LoanProductDefinition,
  LoanProductIcon,
} from "@/lib/loans/products/personal";

export type {
  LoanProductAccent,
  LoanProductDefinition,
  LoanProductIcon,
};

export type LoanProductCode = LoanType;

export type LoanProductCurrency =
  | "EUR"
  | "USD"
  | "GBP"
  | "CHF"
  | "CAD"
  | "AUD"
  | "JPY";

export type LoanProductResponse = {
  product: LoanProductDefinition;
};

export type LoanProductsResponse = {
  products: LoanProductDefinition[];
};

export type LoanProductSelection = {
  code: LoanType;
  slug: string;
  name: string;
  maximumAmount: number;
  indicativeInterestRate: number;
  availableTerms: readonly number[];
  supportedCurrencies:
    readonly LoanProductCurrency[];
  balanceRequirementMessage: string;
};
