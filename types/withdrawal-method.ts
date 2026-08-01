import type {
  WithdrawalMethodType,
} from "@prisma/client";

export type WithdrawalMethodAvailability =
  | "AVAILABLE"
  | "UNAVAILABLE"
  | "COMING_SOON";

export type WithdrawalMethodFee = {
  fixedFee: string;
  percentageFee: string;
  feeLabel: string;
};

export type WithdrawalMethodProcessing = {
  processingTimeMinutes: number | null;
  processingTimeDescription: string;
  supportsInstantWithdrawal: boolean;
};

export type WithdrawalMethodLimits = {
  minimumAmount: string;
  maximumAmount: string | null;
  currency: string | null;
};

export type WithdrawalMethodDestinationFieldType =
  | "TEXT"
  | "EMAIL"
  | "PHONE"
  | "IBAN"
  | "CARD_LAST4"
  | "SELECT";

export type WithdrawalMethodDestinationOption = {
  label: string;
  value: string;
};

export type WithdrawalMethodDestinationField = {
  name: string;
  label: string;
  type: WithdrawalMethodDestinationFieldType;
  required: boolean;
  placeholder?: string;
  description?: string;
  options?: WithdrawalMethodDestinationOption[];
};

export type WithdrawalMethodView = {
  id: string;
  publicId: string;
  code: string;
  name: string;
  description: string;
  provider: string;
  type: WithdrawalMethodType;
  availability: WithdrawalMethodAvailability;
  enabled: boolean;
  country: string | null;
  currency: string | null;
  priority: number;
  fee: WithdrawalMethodFee;
  processing: WithdrawalMethodProcessing;
  limits: WithdrawalMethodLimits;
  destinationFields: WithdrawalMethodDestinationField[];
};

export type WithdrawalMethodsApiSuccessResponse = {
  success: true;
  account: {
    id: string;
    publicId: string;
    currency: string;
    countryCode: string;
  };
  methods: WithdrawalMethodView[];
};

export type WithdrawalMethodsApiErrorResponse = {
  success: false;
  code: string;
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type WithdrawalMethodsApiResponse =
  | WithdrawalMethodsApiSuccessResponse
  | WithdrawalMethodsApiErrorResponse;
