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
  CardServiceError,
} from "@/lib/cards/errors";
import {
  createKycJsonResponse,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  sendPhysicalCardRequestedNotifications,
} from "@/lib/mail/cards";
import {
  prisma,
} from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const QUOTE_CURRENCY =
  "EUR";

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

type EmailDeliverySummary =
  Readonly<{
    attempted: boolean;
    customerSent: boolean;
    customerMessageId: string | null;
    customerError: string | null;
    administratorRecipients: number;
    administratorSent: number;
    administratorErrors: string[];
  }>;

const quoteValuesSchema =
  z
    .object({
      productId:
        z.enum(
          SUPPORTED_CARD_PRODUCTS,
        ),

      accountId:
        z
          .string()
          .trim()
          .min(1)
          .max(191),

      cardholderName:
        z
          .string()
          .trim()
          .min(2)
          .max(80),

      addressLine1:
        z
          .string()
          .trim()
          .min(3)
          .max(255),

      addressLine2:
        z
          .string()
          .trim()
          .max(255),

      city:
        z
          .string()
          .trim()
          .min(2)
          .max(120),

      stateOrRegion:
        z
          .string()
          .trim()
          .max(120),

      postalCode:
        z
          .string()
          .trim()
          .min(3)
          .max(32),

      countryCode:
        z
          .string()
          .trim()
          .length(2)
          .transform(
            (value) =>
              value.toUpperCase(),
          ),

      phone:
        z
          .string()
          .trim()
          .min(7)
          .max(32),

      shippingMethodId:
        z.enum(
          SUPPORTED_SHIPPING_METHODS,
        ),

      termsAccepted:
        z.literal(true),
    })
    .strict();

const quotePayloadSchema =
  z
    .object({
      quoteId:
        z
          .string()
          .uuid(),

      userId:
        z
          .string()
          .trim()
          .min(1),

      values:
        quoteValuesSchema,

      cardFee:
        z
          .string()
          .regex(
            /^\d+(?:\.\d{1,2})?$/,
          ),

      shippingFee:
        z
          .string()
          .regex(
            /^\d+(?:\.\d{1,2})?$/,
          ),

      taxAmount:
        z
          .string()
          .regex(
            /^\d+(?:\.\d{1,2})?$/,
          ),

      totalAmount:
        z
          .string()
          .regex(
            /^\d+(?:\.\d{1,2})?$/,
          ),

      currency:
        z.literal(
          QUOTE_CURRENCY,
        ),

      estimatedDelivery:
        z
          .string()
          .trim()
          .min(1)
          .max(80),

      issuedAt:
        z
          .string()
          .datetime(),

      expiresAt:
        z
          .string()
          .datetime(),
    })
    .strict();

const confirmationSchema =
  z
    .object({
      quoteToken:
        z
          .string()
          .trim()
          .min(20)
          .max(20_000),

      idempotencyKey:
        z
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
    process.env
      .AUTH_SECRET
      ?.trim() ||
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

function getApplicationUrl(): string {
  const configuredUrl =
    process.env
      .NEXT_PUBLIC_APP_URL
      ?.trim() ||
    process.env
      .APP_URL
      ?.trim();

  if (configuredUrl) {
    return configuredUrl.replace(
      /\/+$/,
      "",
    );
  }

  return process.env.NODE_ENV ===
    "production"
    ? "https://my-novera.com"
    : "http://localhost:3000";
}

function getShippingMethod(
  id: ShippingMethodId,
): ShippingMethodConfiguration {
  switch (id) {
    case "free":
      return {
        id:
          "free",
        name:
          "Free Delivery",
        fee:
          0,
        estimatedDelivery:
          "15–30 business days",
      };

    case "standard":
      return {
        id:
          "standard",
        name:
          "Standard Delivery",
        fee:
          4.99,
        estimatedDelivery:
          "5–10 business days",
      };

    case "express":
      return {
        id:
          "express",
        name:
          "Express Delivery",
        fee:
          14.99,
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

function getCardProductName(
  productId: CardProductId,
): string {
  switch (productId) {
    case "novera-mastercard-debit":
      return "Novera Mastercard Debit";

    case "novera-visa-debit":
      return "Novera Visa Debit";
  }
}

function roundMoney(
  value: number,
): number {
  return (
    Math.round(
      (
        value +
        Number.EPSILON
      ) *
        100,
    ) / 100
  );
}

function compareMoney(
  firstValue: string,
  secondValue: number,
): boolean {
  const parsedValue =
    Number(
      firstValue,
    );

  if (
    !Number.isFinite(
      parsedValue,
    )
  ) {
    return false;
  }

  return (
    roundMoney(
      parsedValue,
    ) ===
    roundMoney(
      secondValue,
    )
  );
}

function formatMoney(
  amount: string,
  currency: string,
): string {
  const numericAmount =
    Number(
      amount,
    );

  return new Intl.NumberFormat(
    "en-IE",
    {
      style:
        "currency",

      currency,
    },
  ).format(
    Number.isFinite(
      numericAmount,
    )
      ? numericAmount
      : 0,
  );
}

function maskLast4(
  last4: string,
): string {
  const normalized =
    last4
      .replace(
        /\D/g,
        "",
      )
      .slice(-4)
      .padStart(
        4,
        "0",
      );

  return `•••• •••• •••• ${normalized}`;
}

function buildDeliveryAddress(
  input: Readonly<{
    line1: string;
    line2?: string | null;
    city: string;
    stateRegion?: string | null;
    postalCode: string;
    countryCode: string;
  }>,
): string {
  return [
    input.line1,
    input.line2,
    input.city,
    input.stateRegion,
    input.postalCode,
    input.countryCode,
  ]
    .map(
      (value) =>
        value?.trim() ??
        "",
    )
    .filter(Boolean)
    .join(", ");
}

function verifyQuoteToken(
  token: string,
): QuotePayload | null {
  try {
    const segments =
      token.split(".");

    if (
      segments.length !==
      2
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
        .update(
          encodedPayload,
        )
        .digest(
          "base64url",
        );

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
      ).toString(
        "utf8",
      );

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
      expiresAt <=
        Date.now() ||
      issuedAt >
        Date.now() +
          60_000 ||
      expiresAt <=
        issuedAt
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
      quote.values
        .productId,
    );

  const shippingFee =
    shippingMethod.fee;

  const taxAmount =
    0;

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
  const normalizedLine1 =
    input.line1.trim();

  const normalizedLine2 =
    input.line2.trim() ||
    null;

  const normalizedCity =
    input.city.trim();

  const normalizedStateRegion =
    input.stateRegion
      .trim() ||
    null;

  const normalizedPostalCode =
    input.postalCode.trim();

  const normalizedCountryCode =
    input.countryCode
      .trim()
      .toUpperCase();

  const existingAddress =
    await prisma
      .address
      .findFirst({
        where: {
          userId:
            input.userId,

          line1:
            normalizedLine1,

          line2:
            normalizedLine2,

          city:
            normalizedCity,

          stateRegion:
            normalizedStateRegion,

          postalCode:
            normalizedPostalCode,

          countryCode:
            normalizedCountryCode,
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

  return prisma
    .address
    .create({
      data: {
        userId:
          input.userId,

        label:
          "Card delivery",

        line1:
          normalizedLine1,

        line2:
          normalizedLine2,

        city:
          normalizedCity,

        stateRegion:
          normalizedStateRegion,

        postalCode:
          normalizedPostalCode,

        countryCode:
          normalizedCountryCode,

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

async function sendOrderNotificationsSafely(
  input: Parameters<
    typeof sendPhysicalCardRequestedNotifications
  >[0],
): Promise<EmailDeliverySummary> {
  try {
    console.info(
      "[PHYSICAL_CARD_EMAIL_ATTEMPT]",
      {
        orderId:
          input.order.id,

        reference:
          input.order.reference,

        customerEmail:
          input.customer.email,
      },
    );

    const result =
      await sendPhysicalCardRequestedNotifications(
        input,
      );

    const successfulAdministrators =
      result.administrators.filter(
        (delivery) =>
          delivery.success,
      );

    const administratorErrors =
      result.administrators
        .filter(
          (delivery) =>
            !delivery.success,
        )
        .map(
          (delivery) =>
            delivery.error ||
            "Administrator email delivery failed.",
        );

    if (
      result.customer.success
    ) {
      console.info(
        "[PHYSICAL_CARD_CUSTOMER_EMAIL_SENT]",
        {
          orderId:
            input.order.id,

          customerEmail:
            input.customer.email,

          messageId:
            result.customer.id ??
            null,

          status:
            result.customer.status ??
            null,
        },
      );
    } else {
      console.error(
        "[PHYSICAL_CARD_CUSTOMER_EMAIL_FAILED]",
        {
          orderId:
            input.order.id,

          customerEmail:
            input.customer.email,

          error:
            result.customer.error ??
            "Unknown customer email delivery error.",

          status:
            result.customer.status ??
            null,
        },
      );
    }

    if (
      result.administrators.length ===
      0
    ) {
      console.warn(
        "[PHYSICAL_CARD_ADMIN_EMAIL_SKIPPED]",
        {
          orderId:
            input.order.id,

          reason:
            "No administrator email address is configured.",
        },
      );
    } else if (
      successfulAdministrators.length >
      0
    ) {
      console.info(
        "[PHYSICAL_CARD_ADMIN_EMAIL_SENT]",
        {
          orderId:
            input.order.id,

          attempted:
            result.administrators.length,

          delivered:
            successfulAdministrators.length,
        },
      );
    }

    if (
      administratorErrors.length >
      0
    ) {
      console.error(
        "[PHYSICAL_CARD_ADMIN_EMAIL_FAILED]",
        {
          orderId:
            input.order.id,

          errors:
            administratorErrors,
        },
      );
    }

    return {
      attempted:
        true,

      customerSent:
        result.customer.success,

      customerMessageId:
        result.customer.id ??
        null,

      customerError:
        result.customer.success
          ? null
          : result.customer.error ??
            "Customer email delivery failed.",

      administratorRecipients:
        result.administrators.length,

      administratorSent:
        successfulAdministrators.length,

      administratorErrors,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Unknown physical card email error.";

    console.error(
      "[PHYSICAL_CARD_REQUEST_EMAIL_ERROR]",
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
        : {
            message:
              errorMessage,
          },
    );

    return {
      attempted:
        true,

      customerSent:
        false,

      customerMessageId:
        null,

      customerError:
        errorMessage,

      administratorRecipients:
        0,

      administratorSent:
        0,

      administratorErrors: [
        errorMessage,
      ],
    };
  }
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
    CardServiceError
  ) {
    return createKycJsonResponse(
      {
        success:
          false,

        code:
          error.code,

        message:
          error.message,
      },
      error.status,
    );
  }

  if (
    error instanceof
      Prisma.PrismaClientKnownRequestError
  ) {
    if (
      error.code ===
      "P2002"
    ) {
      return createKycJsonResponse(
        {
          success:
            false,

          code:
            "CARD_ORDER_ALREADY_EXISTS",

          message:
            "A physical card order already exists for this account.",
        },
        409,
      );
    }

    if (
      error.code ===
      "P2003"
    ) {
      return createKycJsonResponse(
        {
          success:
            false,

          code:
            "CARD_ORDER_RELATION_INVALID",

          message:
            "The selected account or delivery address is no longer available.",
        },
        409,
      );
    }

    if (
      error.code ===
      "P2025"
    ) {
      return createKycJsonResponse(
        {
          success:
            false,

          code:
            "CARD_ORDER_RESOURCE_NOT_FOUND",

          message:
            "A required account or delivery record could not be found.",
        },
        404,
      );
    }

    if (
      error.code ===
      "P2023"
    ) {
      return createKycJsonResponse(
        {
          success:
            false,

          code:
            "CARD_ORDER_IDENTIFIER_INVALID",

          message:
            "A card order identifier contains an invalid value.",
        },
        422,
      );
    }
  }

  if (
    error instanceof
      Error &&
    error.message.includes(
      "CARD_ORDER_QUOTE_SECRET",
    )
  ) {
    return createKycJsonResponse(
      {
        success:
          false,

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
      success:
        false,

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
        .catch(
          () => null,
        );

    const parsedRequest =
      confirmationSchema.safeParse(
        requestBody,
      );

    if (
      !parsedRequest.success
    ) {
      return createKycJsonResponse(
        {
          success:
            false,

          code:
            "INVALID_CONFIRMATION",

          message:
            "Invalid card order confirmation.",

          fieldErrors:
            parsedRequest
              .error
              .flatten()
              .fieldErrors,
        },
        422,
      );
    }

    const quote =
      verifyQuoteToken(
        parsedRequest
          .data
          .quoteToken,
      );

    if (
      !quote ||
      quote.userId !==
        user.id
    ) {
      return createKycJsonResponse(
        {
          success:
            false,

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
          success:
            false,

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

    const normalizedCustomerEmail =
      user.email
        ?.trim()
        .toLowerCase() ??
      "";

    if (
      !normalizedCustomerEmail
    ) {
      return createKycJsonResponse(
        {
          success:
            false,

          code:
            "CUSTOMER_EMAIL_MISSING",

          message:
            "A verified customer email address is required before ordering a physical card.",
        },
        422,
      );
    }

    const account =
      await prisma
        .account
        .findFirst({
          where: {
            id:
              values.accountId,

            userId:
              user.id,

            status:
              "ACTIVE",
          },

          select: {
            id:
              true,

            currency:
              true,

            displayName:
              true,

            iban:
              true,
          },
        });

    if (!account) {
      return createKycJsonResponse(
        {
          success:
            false,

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

            card: {
              accountId:
                account.id,
            },

            status: {
              in: [
                "PENDING",
                "APPROVED",
                "IN_PRODUCTION",
                "SHIPPED",
              ],
            },
          },

          select: {
            id:
              true,

            cardId:
              true,

            providerReference:
              true,

            status:
              true,

            createdAt:
              true,
          },

          orderBy: {
            createdAt:
              "desc",
          },
        });

    if (
      existingPendingRequest
    ) {
      console.info(
        "[PHYSICAL_CARD_DUPLICATE_ORDER]",
        {
          orderId:
            existingPendingRequest.id,

          userId:
            user.id,

          emailSent:
            false,

          reason:
            "An active physical card request already exists.",
        },
      );

      return createKycJsonResponse(
        {
          success:
            true,

          duplicate:
            true,

          emailDelivery:
            process.env
              .NODE_ENV ===
            "development"
              ? {
                  attempted:
                    false,

                  customerSent:
                    false,

                  customerMessageId:
                    null,

                  customerError:
                    "Email was not resent because an active physical card request already exists.",

                  administratorRecipients:
                    0,

                  administratorSent:
                    0,

                  administratorErrors:
                    [],
                }
              : undefined,

          order: {
            id:
              existingPendingRequest.id,

            publicId:
              existingPendingRequest.id,

            cardId:
              existingPendingRequest.cardId,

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

    if (!order.card) {
      throw new CardServiceError(
        "PHYSICAL_CARD_NOT_CREATED",
        "The physical card record was not created.",
        500,
      );
    }

    const shippingMethod =
      getShippingMethod(
        values.shippingMethodId,
      );

    const cardName =
      getCardProductName(
        values.productId,
      );

    const reference =
      order.providerReference ??
      order.id;

    const formattedTotal =
      formatMoney(
        quote.totalAmount,
        quote.currency,
      );

    const deliveryAddressText =
      buildDeliveryAddress({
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

    const applicationUrl =
      getApplicationUrl();

    const trackingUrl =
      `${applicationUrl}/cards/order-physical/track?order=${encodeURIComponent(
        order.id,
      )}`;

    const emailDelivery =
      await sendOrderNotificationsSafely({
        customer: {
          id:
            user.id,

          firstName:
            user.firstName
              ?.trim() ||
            "Customer",

          lastName:
            user.lastName
              ?.trim() ||
            "",

          email:
            normalizedCustomerEmail,
        },

        order: {
          id:
            order.id,

          cardId:
            order.card.id,

          reference,

          status:
            String(
              order.status,
            ),

          requestedAt:
            order.createdAt,

          trackingUrl,
        },

        card: {
          name:
            cardName,

          network:
            String(
              network,
            ),

          cardholderName:
            values.cardholderName,

          maskedNumber:
            maskLast4(
              order.card.last4,
            ),
        },

        account: {
          id:
            account.id,

          displayName:
            account.displayName
              ?.trim() ||
            "Novera Account",

          iban:
            account.iban,

          currency:
            account.currency,
        },

        delivery: {
          address:
            deliveryAddressText,

          phone:
            values.phone,

          shippingMethodId:
            shippingMethod.id,

          shippingMethodName:
            shippingMethod.name,

          estimatedDelivery:
            shippingMethod
              .estimatedDelivery,

          formattedTotal,
        },

        supportUrl:
          `${applicationUrl}/support`,
      });

    return createKycJsonResponse(
      {
        success:
          true,

        duplicate:
          false,

        emailDelivery:
          process.env
            .NODE_ENV ===
          "development"
            ? emailDelivery
            : undefined,

        order: {
          id:
            order.id,

          publicId:
            order.id,

          cardId:
            order.card.id,

          reference,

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
            formattedTotal,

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