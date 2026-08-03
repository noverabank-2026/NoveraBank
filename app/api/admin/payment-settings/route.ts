import {
  AuditActorType,
  PaymentMethodStatus,
  Prisma,
  UserRole,
} from "@prisma/client";
import {
  NextRequest,
  NextResponse,
} from "next/server";
import { z } from "zod";

import {
  getAdminSession,
} from "@/lib/admin/get-admin-session";
import {
  BANK_TRANSFER_METHOD_CODE,
  CRYPTO_USDT_TRC20_METHOD_CODE,
  DEPOSIT_CURRENCY,
} from "@/lib/deposits/constants";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
 * VALIDATION
 * ======================================================= */

const bankSettingsSchema = z.object({
  method: z.literal(
    "BANK_TRANSFER",
  ),

  enabled: z.boolean(),

  bankName: z
    .string()
    .trim()
    .min(
      2,
      "Enter the bank name.",
    )
    .max(
      160,
      "The bank name is too long.",
    ),

  accountHolderName: z
    .string()
    .trim()
    .min(
      2,
      "Enter the account holder name.",
    )
    .max(
      160,
      "The account holder name is too long.",
    ),

  iban: z
    .string()
    .trim()
    .min(
      15,
      "Enter a valid IBAN.",
    )
    .max(
      34,
      "The IBAN is too long.",
    ),

  bic: z
    .string()
    .trim()
    .min(
      8,
      "Enter a valid BIC / SWIFT code.",
    )
    .max(
      11,
      "The BIC / SWIFT code is too long.",
    ),

  processingTime: z
    .string()
    .trim()
    .min(
      2,
      "Enter the processing time.",
    )
    .max(
      160,
      "The processing time is too long.",
    ),
});

const cryptoSettingsSchema = z.object({
  method: z.literal(
    "CRYPTO_USDT_TRC20",
  ),

  enabled: z.boolean(),

  network: z.literal(
    "TRC20",
  ),

  walletAddress: z
    .string()
    .trim()
    .min(
      20,
      "Enter a valid TRC20 wallet address.",
    )
    .max(
      190,
      "The wallet address is too long.",
    ),

  confirmationTime: z
    .string()
    .trim()
    .min(
      2,
      "Enter the confirmation time.",
    )
    .max(
      160,
      "The confirmation time is too long.",
    ),
});

const updateSettingsSchema =
  z.discriminatedUnion(
    "method",
    [
      bankSettingsSchema,
      cryptoSettingsSchema,
    ],
  );

/* =========================================================
 * TYPES
 * ======================================================= */

type AdminUser = {
  id: string;
  role: UserRole;
};

type SuperAdminAuthorization =
  | {
      authorized: true;
      user: AdminUser;
    }
  | {
      authorized: false;
      response: NextResponse;
    };

type SerializedPaymentMethodInput = {
  id: string;
  publicId: string;
  code: string;
  displayName: string;
  status: PaymentMethodStatus;
  processingTimeDescription:
    | string
    | null;
  metadata:
    | Prisma.JsonValue
    | null;
  updatedAt: Date;
};

/* =========================================================
 * RESPONSE HELPERS
 * ======================================================= */

function json(
  body: Record<
    string,
    unknown
  >,
  status = 200,
): NextResponse {
  return NextResponse.json(
    body,
    {
      status,

      headers: {
        "Cache-Control":
          "no-store, max-age=0",
      },
    },
  );
}

/* =========================================================
 * AUTHORIZATION
 * ======================================================= */

async function requireSuperAdmin(): Promise<SuperAdminAuthorization> {
  const sessionResult =
    await getAdminSession();

  if (
    !sessionResult.authenticated
  ) {
    return {
      authorized: false,

      response: json(
        {
          success: false,
          code:
            "UNAUTHENTICATED",
          message:
            "An active administrator session is required.",
        },
        401,
      ),
    };
  }

  const adminUser =
    sessionResult.session.user;

  if (
    adminUser.role !==
    UserRole.SUPER_ADMIN
  ) {
    return {
      authorized: false,

      response: json(
        {
          success: false,
          code:
            "FORBIDDEN",
          message:
            "Only a Super Admin can manage deposit payment settings.",
        },
        403,
      ),
    };
  }

  return {
    authorized: true,

    user: {
      id:
        adminUser.id,

      role:
        adminUser.role,
    },
  };
}

/* =========================================================
 * DATA HELPERS
 * ======================================================= */

function isJsonRecord(
  value:
    | Prisma.JsonValue
    | null,
): value is Record<
  string,
  Prisma.JsonValue
> {
  return (
    typeof value ===
      "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function readMetadataString(
  metadata: Record<
    string,
    Prisma.JsonValue
  >,
  key: string,
): string {
  const value =
    metadata[key];

  return typeof value ===
    "string"
    ? value
    : "";
}

function normalizeIban(
  value: string,
): string {
  return value
    .replace(
      /\s+/g,
      "",
    )
    .toUpperCase();
}

function normalizeBic(
  value: string,
): string {
  return value
    .replace(
      /\s+/g,
      "",
    )
    .toUpperCase();
}

function normalizeWalletAddress(
  value: string,
): string {
  return value.trim();
}

/* =========================================================
 * REQUEST METADATA
 * ======================================================= */

function getClientIpAddress(
  request: NextRequest,
): string | null {
  const forwardedFor =
    request.headers.get(
      "x-forwarded-for",
    );

  const value =
    request.headers.get(
      "cf-connecting-ip",
    ) ??
    request.headers.get(
      "x-real-ip",
    ) ??
    forwardedFor
      ?.split(",")[0]
      ?.trim() ??
    null;

  return (
    value
      ?.trim()
      .slice(0, 64) ||
    null
  );
}

function getUserAgent(
  request: NextRequest,
): string | null {
  return (
    request.headers
      .get("user-agent")
      ?.slice(0, 2_000) ??
    null
  );
}

function getRequestId(
  request: NextRequest,
): string | null {
  return (
    request.headers
      .get("x-request-id")
      ?.slice(0, 160) ??
    null
  );
}

/* =========================================================
 * SERIALIZATION
 * ======================================================= */

function serializeMethod(
  method: SerializedPaymentMethodInput,
) {
  const metadata =
    isJsonRecord(
      method.metadata,
    )
      ? method.metadata
      : {};

  if (
    method.code ===
    BANK_TRANSFER_METHOD_CODE
  ) {
    return {
      method:
        "BANK_TRANSFER" as const,

      paymentMethodId:
        method.id,

      paymentMethodPublicId:
        method.publicId,

      code:
        method.code,

      displayName:
        method.displayName,

      enabled:
        method.status ===
        PaymentMethodStatus.ACTIVE,

      bankName:
        readMetadataString(
          metadata,
          "bankName",
        ),

      accountHolderName:
        readMetadataString(
          metadata,
          "accountHolderName",
        ),

      iban:
        readMetadataString(
          metadata,
          "iban",
        ),

      bic:
        readMetadataString(
          metadata,
          "bic",
        ),

      processingTime:
        method
          .processingTimeDescription ??
        "",

      updatedAt:
        method.updatedAt.toISOString(),
    };
  }

  return {
    method:
      "CRYPTO_USDT_TRC20" as const,

    paymentMethodId:
      method.id,

    paymentMethodPublicId:
      method.publicId,

    code:
      method.code,

    displayName:
      method.displayName,

    enabled:
      method.status ===
      PaymentMethodStatus.ACTIVE,

    network:
      "TRC20" as const,

    walletAddress:
      readMetadataString(
        metadata,
        "walletAddress",
      ),

    confirmationTime:
      method
        .processingTimeDescription ??
      "",

    updatedAt:
      method.updatedAt.toISOString(),
  };
}

/* =========================================================
 * GET — LOAD PAYMENT SETTINGS
 * ======================================================= */

export async function GET(): Promise<Response> {
  try {
    const authorization =
      await requireSuperAdmin();

    if (
      !authorization.authorized
    ) {
      return authorization.response;
    }

    const methods =
      await prisma.paymentMethod.findMany({
        where: {
          code: {
            in: [
              BANK_TRANSFER_METHOD_CODE,
              CRYPTO_USDT_TRC20_METHOD_CODE,
            ],
          },
        },

        orderBy: {
          priority:
            "asc",
        },

        select: {
          id: true,
          publicId: true,
          code: true,
          displayName: true,
          status: true,
          processingTimeDescription:
            true,
          metadata: true,
          updatedAt: true,
        },
      });

    const bankMethod =
      methods.find(
        (method) =>
          method.code ===
          BANK_TRANSFER_METHOD_CODE,
      ) ?? null;

    const cryptoMethod =
      methods.find(
        (method) =>
          method.code ===
          CRYPTO_USDT_TRC20_METHOD_CODE,
      ) ?? null;

    return json({
      success: true,

      settings: {
        bank:
          bankMethod
            ? serializeMethod(
                bankMethod,
              )
            : null,

        crypto:
          cryptoMethod
            ? serializeMethod(
                cryptoMethod,
              )
            : null,
      },
    });
  } catch (error: unknown) {
    console.error(
      "[ADMIN_PAYMENT_SETTINGS_GET_ERROR]",
      error instanceof Error
        ? {
            name:
              error.name,

            message:
              error.message,

            stack:
              process.env.NODE_ENV ===
              "development"
                ? error.stack
                : undefined,
          }
        : error,
    );

    return json(
      {
        success: false,
        code:
          "INTERNAL_ERROR",
        message:
          "Payment settings could not be loaded.",
      },
      500,
    );
  }
}

/* =========================================================
 * PUT — UPDATE PAYMENT SETTINGS
 * ======================================================= */

export async function PUT(
  request: NextRequest,
): Promise<Response> {
  try {
    const authorization =
      await requireSuperAdmin();

    if (
      !authorization.authorized
    ) {
      return authorization.response;
    }

    const rawBody =
      await request
        .json()
        .catch(
          () => null,
        );

    if (
      rawBody === null ||
      typeof rawBody !==
        "object" ||
      Array.isArray(rawBody)
    ) {
      return json(
        {
          success: false,
          code:
            "INVALID_JSON",
          message:
            "The request body must be a valid JSON object.",
        },
        400,
      );
    }

    const parsed =
      updateSettingsSchema.safeParse(
        rawBody,
      );

    if (!parsed.success) {
      return json(
        {
          success: false,
          code:
            "VALIDATION_ERROR",
          message:
            "Review the payment settings.",

          fieldErrors:
            parsed.error
              .flatten()
              .fieldErrors,
        },
        422,
      );
    }

    const input =
      parsed.data;

    const code =
      input.method ===
      "BANK_TRANSFER"
        ? BANK_TRANSFER_METHOD_CODE
        : CRYPTO_USDT_TRC20_METHOD_CODE;

    const existing =
      await prisma.paymentMethod.findUnique({
        where: {
          code,
        },

        select: {
          id: true,
          publicId: true,
          code: true,
          displayName: true,
          currencies: true,
          status: true,
          processingTimeDescription:
            true,
          metadata: true,
          updatedAt: true,
        },
      });

    if (!existing) {
      return json(
        {
          success: false,
          code:
            "PAYMENT_METHOD_NOT_FOUND",
          message:
            "The selected payment method does not exist in the database.",
        },
        404,
      );
    }

    const beforeData =
      serializeMethod(
        existing,
      );

    /*
     * Existing metadata is preserved.
     *
     * Fields no longer displayed in the Admin form, such as:
     * - paymentReferenceFormat
     * - instructions
     * - warning
     *
     * remain untouched so existing deposit logic does not break.
     */
    const existingMetadata =
      isJsonRecord(
        existing.metadata,
      )
        ? existing.metadata
        : {};

    const nextMetadata:
      Prisma.InputJsonObject =
      input.method ===
      "BANK_TRANSFER"
        ? {
            ...existingMetadata,

            method:
              "BANK_TRANSFER",

            bankName:
              input.bankName.trim(),

            accountHolderName:
              input.accountHolderName.trim(),

            iban:
              normalizeIban(
                input.iban,
              ),

            bic:
              normalizeBic(
                input.bic,
              ),
          }
        : {
            ...existingMetadata,

            method:
              "CRYPTO_USDT_TRC20",

            asset:
              "USDT",

            network:
              "TRC20",

            walletAddress:
              normalizeWalletAddress(
                input.walletAddress,
              ),
          };

    const processingTime =
      input.method ===
      "BANK_TRANSFER"
        ? input.processingTime.trim()
        : input.confirmationTime.trim();

    const currencies =
      Array.from(
        new Set([
          ...existing.currencies,
          DEPOSIT_CURRENCY,
        ]),
      );

    const ipAddress =
      getClientIpAddress(
        request,
      );

    const userAgent =
      getUserAgent(
        request,
      );

    const requestId =
      getRequestId(
        request,
      );

    const updated =
      await prisma.$transaction(
        async (
          transaction,
        ) => {
          const paymentMethod =
            await transaction.paymentMethod.update({
              where: {
                id:
                  existing.id,
              },

              data: {
                status:
                  input.enabled
                    ? PaymentMethodStatus.ACTIVE
                    : PaymentMethodStatus.INACTIVE,

                currencies,

                processingTimeDescription:
                  processingTime,

                metadata:
                  nextMetadata,
              },

              select: {
                id: true,
                publicId: true,
                code: true,
                displayName: true,
                status: true,
                processingTimeDescription:
                  true,
                metadata: true,
                updatedAt: true,
              },
            });

          const afterData =
            serializeMethod(
              paymentMethod,
            );

          /*
           * Audit remains automatic for security and traceability.
           * It is no longer displayed on the simplified Payment Settings page.
           */
          await transaction.auditLog.create({
            data: {
              actorId:
                authorization.user.id,

              actorType:
                AuditActorType.STAFF,

              action:
                "DEPOSIT_PAYMENT_SETTINGS_UPDATED",

              entityType:
                "PaymentMethod",

              entityId:
                paymentMethod.id,

              requestId,
              ipAddress,
              userAgent,

              beforeData:
                beforeData as unknown as Prisma.InputJsonValue,

              afterData:
                afterData as unknown as Prisma.InputJsonValue,

              metadata: {
                method:
                  input.method,

                code,
              },
            },
          });

          return afterData;
        },
        {
          isolationLevel:
            Prisma
              .TransactionIsolationLevel
              .Serializable,
        },
      );

    return json({
      success: true,

      message:
        input.method ===
        "BANK_TRANSFER"
          ? "Bank transfer settings were updated successfully."
          : "Crypto USDT settings were updated successfully.",

      setting:
        updated,
    });
  } catch (error: unknown) {
    console.error(
      "[ADMIN_PAYMENT_SETTINGS_PUT_ERROR]",
      error instanceof Error
        ? {
            name:
              error.name,

            message:
              error.message,

            stack:
              process.env.NODE_ENV ===
              "development"
                ? error.stack
                : undefined,
          }
        : error,
    );

    return json(
      {
        success: false,
        code:
          "INTERNAL_ERROR",
        message:
          "Payment settings could not be updated.",
      },
      500,
    );
  }
}