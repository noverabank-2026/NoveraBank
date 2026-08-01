import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

import {
  CardNetwork,
  Prisma,
} from "@prisma/client";
import {
  z,
} from "zod";

import {
  createPhysicalCardOrder,
} from "@/lib/cards/card-order-service";
import {
  createKycJsonResponse,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  prisma,
} from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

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

type ShippingMethodConfiguration =
  Readonly<{
    id: ShippingMethodId;
    name: string;
    fee: number;
    estimatedDelivery: string;
  }>;

const quoteValuesSchema = z
  .object({
    productId: z.enum(
      SUPPORTED_CARD_PRODUCTS,
    ),

    accountId: z
      .string()
      .trim()
      .min(1)
      .max(191),

    cardholderName: z
      .string()
      .trim()
      .min(2)
      .max(80),

    addressLine1: z
      .string()
      .trim()
      .min(3)
      .max(255),

    addressLine2: z
      .string()
      .trim()
      .max(255),

    city: z
      .string()
      .trim()
      .min(2)
      .max(120),

    stateOrRegion: z
      .string()
      .trim()
      .max(120),

    postalCode: z
      .string()
      .trim()
      .min(3)
      .max(32),

    countryCode: z
      .string()
      .trim()
      .length(2)
      .transform((value) =>
        value.toUpperCase(),
      ),

    phone: z
      .string()
      .trim()
      .min(7)
      .max(32),

    shippingMethodId: z.enum(
      SUPPORTED_SHIPPING_METHODS,
    ),

    termsAccepted:
      z.literal(true),
  })
  .strict();

const quotePayloadSchema = z
  .object({
    quoteId: z
      .string()
      .uuid(),

    userId: z
      .string()
      .trim()
      .min(1),

    values:
      quoteValuesSchema,

    cardFee: z
      .string()
      .regex(
        /^\d+(?:\.\d{1,2})?$/,
      ),

    shippingFee: z
      .string()
      .regex(
        /^\d+(?:\.\d{1,2})?$/,
      ),

    taxAmount: z
      .string()
      .regex(
        /^\d+(?:\.\d{1,2})?$/,
      ),

    totalAmount: z
      .string()
      .regex(
        /^\d+(?:\.\d{1,2})?$/,
      ),

    currency:
      z.literal(
        QUOTE_CURRENCY,
      ),

    estimatedDelivery: z
      .string()
      .trim()
      .min(1)
      .max(80),

    issuedAt: z
      .string()
      .datetime(),

    expiresAt: z
      .string()
      .datetime(),
  })
  .strict();

const confirmationSchema = z
  .object({
    quoteToken: z
      .string()
      .trim()
      .min(20)
      .max(20_000),

    idempotencyKey: z
      .string()
      .uuid(),
  })
  .strict();

type QuotePayload =
  z.infer<
    typeof quotePayloadSchema
  >;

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

function getShippingMethod(
  id: ShippingMethodId,
): ShippingMethodConfiguration {
  switch (id) {
    case "free":
      return {
        id: "free",
        name: "Free Delivery",
        fee: 0,
        estimatedDelivery:
          "15–30 business days",
      };

    case "standard":
      return {
        id: "standard",
        name: "Standard Delivery",
        fee: 4.99,
        estimatedDelivery:
          "5–10 business days",
      };

    case "express":
      return {
        id: "express",
        name: "Express Delivery",
        fee: 14.99,
        estimatedDelivery:
          "2–4 business days",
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

function getCardNetwork(
  productId: CardProductId,
): CardNetwork {
  switch (productId) {
    case "novera-mastercard-debit":
      return CardNetwork.MASTERCARD;

    case "novera-visa-debit":
      return CardNetwork.VISA;
  }
}

function roundMoney(
  value: number,
): number {
  return Math.round(
    (value + Number.EPSILON) *
      100,
  ) / 100;
}

function compareMoney(
  firstValue: string,
  secondValue: number,
): boolean {
  const parsedValue =
    Number(firstValue);

  if (
    !Number.isFinite(
      parsedValue,
    )
  ) {
    return false;
  }

  return (
    roundMoney(parsedValue) ===
    roundMoney(secondValue)
  );
}

function formatMoney(
  amount: string,
  currency: string,
): string {
  const numericAmount =
    Number(amount);

  return new Intl.NumberFormat(
    "en-IE",
    {
      style: "currency",
      currency,
    },
  ).format(
    Number.isFinite(numericAmount)
      ? numericAmount
      : 0,
  );
}

function verifyQuoteToken(
  token: string,
): QuotePayload | null {
  try {
    const segments =
      token.split(".");

    if (
      segments.length !== 2
    ) {
      return null;
    }

    const [
      encodedPayload,
      receivedSignature,
    ] = segments;

    if (
      !encodedPayload ||
      !receivedSignature
    ) {
      return null;
    }

    const expectedSignature =
      createHmac(
        "sha256",
        getQuoteSecret(),
      )
        .update(encodedPayload)
        .digest("base64url");

    const receivedBuffer =
      Buffer.from(
        receivedSignature,
        "utf8",
      );

    const expectedBuffer =
      Buffer.from(
        expectedSignature,
        "utf8",
      );

    if (
      receivedBuffer.length !==
      expectedBuffer.length
    ) {
      return null;
    }

    if (
      !timingSafeEqual(
        receivedBuffer,
        expectedBuffer,
      )
    ) {
      return null;
    }

    const decodedPayload =
      Buffer.from(
        encodedPayload,
        "base64url",
      ).toString("utf8");

    const rawPayload: unknown =
      JSON.parse(
        decodedPayload,
      );

    const parsedPayload =
      quotePayloadSchema.safeParse(
        rawPayload,
      );

    if (
      !parsedPayload.success
    ) {
      return null;
    }

    const payload =
      parsedPayload.data;

    const issuedAt =
      new Date(
        payload.issuedAt,
      ).getTime();

    const expiresAt =
      new Date(
        payload.expiresAt,
      ).getTime();

    if (
      !Number.isFinite(
        issuedAt,
      ) ||
      !Number.isFinite(
        expiresAt,
      ) ||
      expiresAt <= Date.now() ||
      issuedAt >
        Date.now() + 60_000 ||
      expiresAt <= issuedAt
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

function verifyQuoteAmounts(
  quote: QuotePayload,
): boolean {
  const shippingMethod =
    getShippingMethod(
      quote.values
        .shippingMethodId,
    );

  const cardFee =
    getCardFee(
      quote.values.productId,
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

  return (
    compareMoney(
      quote.cardFee,
      cardFee,
    ) &&
    compareMoney(
      quote.shippingFee,
      shippingFee,
    ) &&
    compareMoney(
      quote.taxAmount,
      taxAmount,
    ) &&
    compareMoney(
      quote.totalAmount,
      totalAmount,
    ) &&
    quote.estimatedDelivery ===
      shippingMethod
        .estimatedDelivery
  );
}

async function findOrCreateDeliveryAddress(
  input: Readonly<{
    userId: string;
    line1: string;
    line2: string;
    city: string;
    stateRegion: string;
    postalCode: string;
    countryCode: string;
  }>,
): Promise<{
  id: string;
}> {
  const normalizedLine2 =
    input.line2.trim() || null;

  const normalizedStateRegion =
    input.stateRegion.trim() ||
    null;

  const existingAddress =
    await prisma.address.findFirst({
      where: {
        userId:
          input.userId,

        line1:
          input.line1,

        line2:
          normalizedLine2,

        city:
          input.city,

        stateRegion:
          normalizedStateRegion,

        postalCode:
          input.postalCode,

        countryCode:
          input.countryCode,
      },

      select: {
        id: true,
      },

      orderBy: {
        createdAt:
          "desc",
      },
    });

  if (existingAddress) {
    return existingAddress;
  }

  return prisma.address.create({
    data: {
      userId:
        input.userId,

      label:
        "Card delivery",

      line1:
        input.line1,

      line2:
        normalizedLine2,

      city:
        input.city,

      stateRegion:
        normalizedStateRegion,

      postalCode:
        input.postalCode,

      countryCode:
        input.countryCode,

      isPrimary:
        false,

      isVerified:
        false,
    },

    select: {
      id: true,
    },
  });
}

function handleCardOrderError(
  error: unknown,
): Response {
  console.error(
    "[PHYSICAL_CARD_CONFIRM_ROUTE_ERROR]",
    error instanceof Error
      ? {
          name:
            error.name,

          message:
            error.message,

          stack:
            process.env
              .NODE_ENV ===
            "development"
              ? error.stack
              : undefined,
        }
      : error,
  );

  if (
    error instanceof
      Prisma.PrismaClientKnownRequestError
  ) {
    if (
      error.code === "P2002"
    ) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "CARD_ORDER_ALREADY_EXISTS",

          message:
            "A physical card order already exists for this account.",
        },
        409,
      );
    }

    if (
      error.code === "P2003"
    ) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "CARD_ORDER_RELATION_INVALID",

          message:
            "The selected account or delivery address is no longer available.",
        },
        409,
      );
    }

    if (
      error.code === "P2025"
    ) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "CARD_ORDER_RESOURCE_NOT_FOUND",

          message:
            "A required account or delivery record could not be found.",
        },
        404,
      );
    }
  }

  if (
    error instanceof Error &&
    error.message.includes(
      "CARD_ORDER_QUOTE_SECRET",
    )
  ) {
    return createKycJsonResponse(
      {
        success: false,

        code:
          "CARD_ORDER_CONFIGURATION_ERROR",

        message:
          "The card order service is not configured correctly. Please contact support.",
      },
      503,
    );
  }

  return createKycJsonResponse(
    {
      success: false,

      code:
        "PHYSICAL_CARD_ORDER_FAILED",

      message:
        "We could not submit your physical card order. Please verify your information and try again.",
    },
    500,
  );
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

    const parsedRequest =
      confirmationSchema.safeParse(
        requestBody,
      );

    if (
      !parsedRequest.success
    ) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "INVALID_CONFIRMATION",

          message:
            "Invalid card order confirmation.",

          fieldErrors:
            parsedRequest.error
              .flatten()
              .fieldErrors,
        },
        422,
      );
    }

    const quote =
      verifyQuoteToken(
        parsedRequest.data
          .quoteToken,
      );

    if (
      !quote ||
      quote.userId !== user.id
    ) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "QUOTE_INVALID_OR_EXPIRED",

          message:
            "The card order quote is invalid or expired.",
        },
        409,
      );
    }

    if (
      !verifyQuoteAmounts(
        quote,
      )
    ) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "QUOTE_AMOUNT_MISMATCH",

          message:
            "The card order quote no longer matches the available delivery options. Request a new quote.",
        },
        409,
      );
    }

    const values =
      quote.values;

    const account =
      await prisma.account.findFirst({
        where: {
          id:
            values.accountId,

          userId:
            user.id,

          status:
            "ACTIVE",
        },

        select: {
          id: true,
          currency: true,
        },
      });

    if (!account) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "CARD_ACCOUNT_NOT_FOUND",

          message:
            "The selected account was not found or is not eligible for a physical card.",
        },
        404,
      );
    }

    const existingPendingRequest =
      await prisma
        .physicalCardRequest
        .findFirst({
          where: {
            userId:
              user.id,

            status: {
              in: [
                "PENDING",
                "APPROVED",
                "IN_PRODUCTION",
              ],
            },
          },

          select: {
            id: true,
            providerReference:
              true,
            status: true,
            createdAt: true,
          },

          orderBy: {
            createdAt:
              "desc",
          },
        });

    if (
      existingPendingRequest
    ) {
      return createKycJsonResponse(
        {
          success: true,

          duplicate:
            true,

          order: {
            id:
              existingPendingRequest.id,

            publicId:
              existingPendingRequest.id,

            reference:
              existingPendingRequest
                .providerReference ??
              existingPendingRequest.id,

            status:
              existingPendingRequest.status,

            shippingMethodId:
              values.shippingMethodId,

            estimatedDelivery:
              quote.estimatedDelivery,

            createdAt:
              existingPendingRequest
                .createdAt
                .toISOString(),
          },
        },
        200,
      );
    }

    const deliveryAddress =
      await findOrCreateDeliveryAddress({
        userId:
          user.id,

        line1:
          values.addressLine1,

        line2:
          values.addressLine2,

        city:
          values.city,

        stateRegion:
          values.stateOrRegion,

        postalCode:
          values.postalCode,

        countryCode:
          values.countryCode,
      });

    const network =
      getCardNetwork(
        values.productId,
      );

    const order =
      await createPhysicalCardOrder(
        user.id,
        {
          accountId:
            account.id,

          deliveryAddressId:
            deliveryAddress.id,

          cardholderName:
            values.cardholderName,

          network,
        },
      );

    const shippingMethod =
      getShippingMethod(
        values.shippingMethodId,
      );

    return createKycJsonResponse(
      {
        success: true,

        duplicate:
          false,

        order: {
          id:
            order.id,

          publicId:
            order.id,

          reference:
            order.providerReference ??
            order.id,

          status:
            order.status,

          shippingMethodId:
            shippingMethod.id,

          shippingMethodName:
            shippingMethod.name,

          shippingFee:
            quote.shippingFee,

          formattedShippingFee:
            formatMoney(
              quote.shippingFee,
              quote.currency,
            ),

          totalAmount:
            quote.totalAmount,

          formattedTotalAmount:
            formatMoney(
              quote.totalAmount,
              quote.currency,
            ),

          estimatedDelivery:
            quote.estimatedDelivery,

          createdAt:
            order.createdAt
              .toISOString(),
        },
      },
      201,
    );
  } catch (error) {
    return handleCardOrderError(
      error,
    );
  }
}