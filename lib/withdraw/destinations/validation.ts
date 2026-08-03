import { z } from "zod";

import {
  PAYMENT_CARD_BRANDS,
  SUPPORTED_MOBILE_WALLET_PROVIDERS,
  SUPPORTED_WITHDRAW_DESTINATION_CURRENCIES,
  WITHDRAW_DESTINATION_HOLDER_MAX_LENGTH,
  WITHDRAW_DESTINATION_NICKNAME_MAX_LENGTH,
} from "@/lib/withdraw/destinations/constants";
import {
  isValidIban,
  validateBic,
} from "@/lib/withdraw/destinations/bank-account";
import {
  validateCardExpiry,
  validateCardLast4,
  validateProviderToken,
} from "@/lib/withdraw/destinations/payment-card";
import {
  validateWalletEmail,
  validateWalletIdentifier,
  validateWalletPhone,
} from "@/lib/withdraw/destinations/mobile-wallet";

const baseSchema = z.object({
  nickname: z
    .string()
    .trim()
    .max(WITHDRAW_DESTINATION_NICKNAME_MAX_LENGTH)
    .optional()
    .nullable(),
  accountHolderName: z
    .string()
    .trim()
    .min(2)
    .max(WITHDRAW_DESTINATION_HOLDER_MAX_LENGTH),
  countryCode: z
    .string()
    .trim()
    .length(2)
    .transform((value) => value.toUpperCase()),
  currency: z.enum(
    SUPPORTED_WITHDRAW_DESTINATION_CURRENCIES,
  ),
  isDefault: z.boolean().optional().default(false),
  methodType: z.enum([
    "BANK_TRANSFER",
    "DEBIT_CARD",
    "MOBILE_WALLET",
    "NOVERA_WALLET",
  ]),
});

export const bankDestinationSchema = baseSchema
  .extend({
    type: z.literal("BANK_ACCOUNT"),
    bankName: z.string().trim().max(160).optional().nullable(),
    iban: z
      .string()
      .trim()
      .refine(isValidIban, "Enter a valid IBAN."),
    bic: z
      .string()
      .trim()
      .optional()
      .nullable()
      .refine(validateBic, "Enter a valid BIC / SWIFT code."),
  })
  .strict();

export const cardDestinationSchema = baseSchema
  .extend({
    type: z.literal("PAYMENT_CARD"),
    cardBrand: z.enum(PAYMENT_CARD_BRANDS),
    cardLast4: z
      .string()
      .refine(validateCardLast4, "Card last4 must contain 4 digits."),
    cardExpiryMonth: z.number().int().min(1).max(12),
    cardExpiryYear: z.number().int().min(2000),
    providerToken: z
      .string()
      .refine(
        validateProviderToken,
        "A valid provider token is required.",
      ),
  })
  .refine(
    (value) =>
      validateCardExpiry(
        value.cardExpiryMonth,
        value.cardExpiryYear,
      ),
    {
      path: ["cardExpiryYear"],
      message: "The card is expired.",
    },
  )
  .strict();

export const mobileWalletDestinationSchema = baseSchema
  .extend({
    type: z.literal("MOBILE_WALLET"),
    walletProvider: z.enum(
      SUPPORTED_MOBILE_WALLET_PROVIDERS,
    ),
    walletIdentifier: z
      .string()
      .refine(
        validateWalletIdentifier,
        "Enter a valid wallet identifier.",
      ),
    walletPhone: z
      .string()
      .optional()
      .nullable()
      .refine(validateWalletPhone, "Enter a valid phone number."),
    walletEmail: z
      .string()
      .optional()
      .nullable()
      .refine(validateWalletEmail, "Enter a valid email address."),
  })
  .strict();

export const noveraWalletDestinationSchema = baseSchema
  .extend({
    type: z.literal("NOVERA_WALLET"),
    walletId: z.string().trim().min(1),
  })
  .strict();

export const createWithdrawalDestinationSchema =
  z.discriminatedUnion("type", [
    bankDestinationSchema,
    cardDestinationSchema,
    mobileWalletDestinationSchema,
    noveraWalletDestinationSchema,
  ]);

export const updateWithdrawalDestinationSchema = z
  .object({
    nickname: z.string().trim().max(80).optional().nullable(),
    accountHolderName: z.string().trim().min(2).max(160).optional(),
    countryCode: z
      .string()
      .trim()
      .length(2)
      .transform((value) => value.toUpperCase())
      .optional(),
    currency: z
      .enum(SUPPORTED_WITHDRAW_DESTINATION_CURRENCIES)
      .optional(),
    bankName: z.string().trim().max(160).optional().nullable(),
    bic: z
      .string()
      .trim()
      .optional()
      .nullable()
      .refine(validateBic, "Enter a valid BIC / SWIFT code."),
    walletProvider: z
      .enum(SUPPORTED_MOBILE_WALLET_PROVIDERS)
      .optional(),
    walletIdentifier: z.string().trim().min(3).optional(),
    walletPhone: z
      .string()
      .optional()
      .nullable()
      .refine(validateWalletPhone, "Enter a valid phone number."),
    walletEmail: z
      .string()
      .optional()
      .nullable()
      .refine(validateWalletEmail, "Enter a valid email address."),
    isDefault: z.boolean().optional(),
  })
  .strict();

export const destinationIdSchema = z.object({
  destinationId: z.string().trim().min(1),
});
