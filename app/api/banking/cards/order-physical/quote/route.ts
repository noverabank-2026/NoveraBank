import {
  createHmac,
  randomUUID,
} from "node:crypto";

import {
  z,
} from "zod";

import {
  formatCardMoney,
} from "@/lib/cards/formatters";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  prisma,
} from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const QUOTE_EXPIRATION_MINUTES = 15;
const QUOTE_CURRENCY = "EUR";

const SUPPORTED_CARD_PRODUCTS = [
  "novera-visa-debit",
  "novera-mastercard-debit",
] as const;

const SUPPORTED_SHIPPING_METHODS = [
  "free",
  "standard",
  "express",
] as const;

type CardProductId =
  (typeof SUPPORTED_CARD_PRODUCTS)[number];

type ShippingMethodId =
  (typeof SUPPORTED_SHIPPING_METHODS)[number];

type ShippingMethodDetails = Readonly<{
  id: ShippingMethodId;
  name: string;
  fee: number;
  estimatedDelivery: string;
  minimumBusinessDays: number;
  maximumBusinessDays: number;
}>;

type QuoteOrderValues = Readonly<{
  productId: CardProductId;
  accountId: string;
  cardholderName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  stateOrRegion: string;
  postalCode: string;
  countryCode: string;
  phone: string;
  shippingMethodId: ShippingMethodId;
  termsAccepted: true;
}>;

type QuotePayload = Readonly<{
  quoteId: string;
  userId: string;
  values: QuoteOrderValues;
  cardFee: string;
  shippingFee: string;
  taxAmount: string;
  totalAmount: string;
  currency: typeof QUOTE_CURRENCY;
  estimatedDelivery: string;
  issuedAt: string;
  expiresAt: string;
}>;

const cardOrderQuoteSchema = z.object({
  productId: z.enum(
    SUPPORTED_CARD_PRODUCTS,
  ),

  accountId: z
    .string()
    .trim()
    .min(
      1,
      "A valid account is required.",
    )
    .max(191),

  cardholderName: z
    .string()
    .trim()
    .min(
      2,
      "The cardholder name is required.",
    )
    .max(
      80,
      "The cardholder name is too long.",
    )
    .transform((value) =>
      value
        .replace(/\s+/g, " ")
        .toUpperCase(),
    ),

  addressLine1: z
    .string()
    .trim()
    .min(
      3,
      "The primary address is required.",
    )
    .max(255),

  addressLine2: z
    .string()
    .trim()
    .max(255)
    .default(""),

  city: z
    .string()
    .trim()
    .min(
      2,
      "The city is required.",
    )
    .max(120),

  stateOrRegion: z
    .string()
    .trim()
    .max(120)
    .default(""),

  postalCode: z
    .string()
    .trim()
    .min(
      3,
      "The postal code is required.",
    )
    .max(32),

  countryCode: z
    .string()
    .trim()
    .length(
      2,
      "The country code must contain two letters.",
    )
    .transform((value) =>
      value.toUpperCase(),
    ),

  phone: z
    .string()
    .trim()
    .min(
      7,
      "A valid phone number is required.",
    )
    .max(32),

  shippingMethodId: z.enum(
    SUPPORTED_SHIPPING_METHODS,
  ),

  termsAccepted: z.literal(
    true,
    {
      error:
        "You must accept the physical card terms.",
    },
  ),
});

function getQuoteSecret(): string {
  const secret =
    process.env
      .CARD_ORDER_QUOTE_SECRET
      ?.trim() ||
    process.env.AUTH_SECRET?.trim() ||
    process.env
      .NEXTAUTH_SECRET
      ?.trim();

  if (secret) {
    return secret;
  }

  if (
    process.env.NODE_ENV ===
    "production"
  ) {
    throw new Error(
      "CARD_ORDER_QUOTE_SECRET is required in production.",
    );
  }

  return "development-card-order-secret-change-me";
}

function signQuote(
  payload: QuotePayload,
): string {
  const encodedPayload = Buffer.from(
    JSON.stringify(payload),
    "utf8",
  ).toString("base64url");

  const signature = createHmac(
    "sha256",
    getQuoteSecret(),
  )
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

function getShippingMethodDetails(
  shippingMethodId: ShippingMethodId,
): ShippingMethodDetails {
  switch (shippingMethodId) {
    case "free":
      return {
        id: "free",
        name: "Free Delivery",
        fee: 0,
        estimatedDelivery:
          "15–30 business days",
        minimumBusinessDays: 15,
        maximumBusinessDays: 30,
      };

    case "standard":
      return {
        id: "standard",
        name: "Standard Delivery",
        fee: 4.99,
        estimatedDelivery:
          "5–10 business days",
        minimumBusinessDays: 5,
        maximumBusinessDays: 10,
      };

    case "express":
      return {
        id: "express",
        name: "Express Delivery",
        fee: 14.99,
        estimatedDelivery:
          "2–4 business days",
        minimumBusinessDays: 2,
        maximumBusinessDays: 4,
      };
  }
}

function getCardFee(
  productId: CardProductId,
): number {
  switch (productId) {
    case "novera-visa-debit":
    case "novera-mastercard-debit":
      return 0;
  }
}

function roundMoney(
  value: number,
): number {
  return Math.round(
    (value + Number.EPSILON) * 100,
  ) / 100;
}

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const user =
      await requireKycUser();

    const requestBody: unknown =
      await request
        .json()
        .catch(() => null);

    const parsed =
      cardOrderQuoteSchema.safeParse(
        requestBody,
      );

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "INVALID_CARD_ORDER",
          message:
            "The card order contains invalid information.",
          fieldErrors:
            parsed.error.flatten()
              .fieldErrors,
        },
        422,
      );
    }

    const values =
      parsed.data;

    const account =
      await prisma.account.findFirst({
        where: {
          id: values.accountId,
          userId: user.id,
          status: "ACTIVE",
        },

        select: {
          id: true,
          currency: true,
          status: true,
        },
      });

    if (!account) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "CARD_ACCOUNT_NOT_FOUND",
          message:
            "The selected account was not found or is not eligible for a card order.",
        },
        404,
      );
    }

    const shippingMethod =
      getShippingMethodDetails(
        values.shippingMethodId,
      );

    const cardFee =
      getCardFee(
        values.productId,
      );

    const shippingFee =
      shippingMethod.fee;

    const taxAmount = 0;

    const totalAmount =
      roundMoney(
        cardFee +
          shippingFee +
          taxAmount,
      );

    const issuedAt =
      new Date();

    const expiresAt =
      new Date(
        issuedAt.getTime() +
          QUOTE_EXPIRATION_MINUTES *
            60 *
            1000,
      );

    const quoteId =
      randomUUID();

    const payload: QuotePayload =
      {
        quoteId,
        userId: user.id,
        values,
        cardFee:
          cardFee.toFixed(2),
        shippingFee:
          shippingFee.toFixed(2),
        taxAmount:
          taxAmount.toFixed(2),
        totalAmount:
          totalAmount.toFixed(2),
        currency:
          QUOTE_CURRENCY,
        estimatedDelivery:
          shippingMethod
            .estimatedDelivery,
        issuedAt:
          issuedAt.toISOString(),
        expiresAt:
          expiresAt.toISOString(),
      };

    return createKycJsonResponse({
      success: true,

      quote: {
        quoteId,

        productId:
          values.productId,

        accountId:
          account.id,

        shippingMethodId:
          shippingMethod.id,

        shippingMethodName:
          shippingMethod.name,

        cardFee:
          formatCardMoney(
            cardFee,
            QUOTE_CURRENCY,
          ),

        shippingFee:
          formatCardMoney(
            shippingFee,
            QUOTE_CURRENCY,
          ),

        taxAmount:
          formatCardMoney(
            taxAmount,
            QUOTE_CURRENCY,
          ),

        totalAmount:
          totalAmount.toFixed(2),

        currency:
          QUOTE_CURRENCY,

        formattedTotalAmount:
          formatCardMoney(
            totalAmount,
            QUOTE_CURRENCY,
          ),

        estimatedDelivery:
          shippingMethod
            .estimatedDelivery,

        minimumBusinessDays:
          shippingMethod
            .minimumBusinessDays,

        maximumBusinessDays:
          shippingMethod
            .maximumBusinessDays,

        issuedAt:
          issuedAt.toISOString(),

        expiresAt:
          expiresAt.toISOString(),

        token:
          signQuote(payload),
      },
    });
  } catch (error) {
    console.error(
      "[PHYSICAL_CARD_QUOTE_ROUTE_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
          }
        : error,
    );

    return handleKycRouteError(
      error,
    );
  }
}