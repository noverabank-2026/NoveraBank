import "server-only";

import {
  createHash,
  timingSafeEqual,
} from "node:crypto";

import {
  Prisma,
  SessionStatus,
  UserStatus,
  VerificationStatus,
} from "@prisma/client";
import {
  NextRequest,
  NextResponse,
} from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getSessionCookieName } from "@/lib/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const DEFAULT_MAX_VERIFICATION_ATTEMPTS = 5;
const MIN_MAX_VERIFICATION_ATTEMPTS = 3;
const MAX_MAX_VERIFICATION_ATTEMPTS = 10;
const MAX_REQUEST_BODY_BYTES = 8_000;

const verifyEmailSchema = z.object({
  email: z
    .string({
      error: "Email address is required.",
    })
    .trim()
    .toLowerCase()
    .min(1, "Email address is required.")
    .max(320, "Email address is too long.")
    .email("Enter a valid email address."),

  code: z
    .string({
      error: "Verification code is required.",
    })
    .trim()
    .regex(
      /^\d{6}$/,
      "Enter the complete 6-digit verification code.",
    ),
});

type VerifyEmailInput = z.infer<
  typeof verifyEmailSchema
>;

type VerifyEmailFieldName = keyof VerifyEmailInput;

type VerifyEmailFieldErrors = Partial<
  Record<VerifyEmailFieldName, string[]>
>;

type VerifyEmailSuccessResponse = {
  success: true;
  message: string;
  redirectTo: string;
};

type VerifyEmailErrorResponse = {
  success: false;
  message: string;
  fieldErrors?: VerifyEmailFieldErrors;
  attemptsRemaining?: number;
  codeExpired?: boolean;
};

type VerifyEmailResponse =
  | VerifyEmailSuccessResponse
  | VerifyEmailErrorResponse;

class VerifyEmailRouteError extends Error {
  readonly status: number;
  readonly fieldErrors?: VerifyEmailFieldErrors;
  readonly attemptsRemaining?: number;
  readonly codeExpired?: boolean;

  constructor({
    message,
    status,
    fieldErrors,
    attemptsRemaining,
    codeExpired,
  }: {
    message: string;
    status: number;
    fieldErrors?: VerifyEmailFieldErrors;
    attemptsRemaining?: number;
    codeExpired?: boolean;
  }) {
    super(message);

    this.name = "VerifyEmailRouteError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.attemptsRemaining = attemptsRemaining;
    this.codeExpired = codeExpired;
  }
}

function jsonResponse(
  body: VerifyEmailResponse,
  status: number,
): NextResponse<VerifyEmailResponse> {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control":
        "no-store, no-cache, must-revalidate, max-age=0",
      Pragma: "no-cache",
      Expires: "0",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function readBoundedInteger({
  value,
  fallback,
  minimum,
  maximum,
}: {
  value: string | undefined;
  fallback: number;
  minimum: number;
  maximum: number;
}): number {
  const parsedValue = Number.parseInt(
    value ?? "",
    10,
  );

  if (!Number.isInteger(parsedValue)) {
    return fallback;
  }

  return Math.min(
    Math.max(parsedValue, minimum),
    maximum,
  );
}

function getMaximumVerificationAttempts(): number {
  return readBoundedInteger({
    value:
      process.env.EMAIL_VERIFICATION_MAX_ATTEMPTS,
    fallback:
      DEFAULT_MAX_VERIFICATION_ATTEMPTS,
    minimum:
      MIN_MAX_VERIFICATION_ATTEMPTS,
    maximum:
      MAX_MAX_VERIFICATION_ATTEMPTS,
  });
}

function getVerificationCodePepper(): string {
  const configuredPepper =
    process.env.EMAIL_VERIFICATION_CODE_PEPPER?.trim();

  if (configuredPepper) {
    return configuredPepper;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "EMAIL_VERIFICATION_CODE_PEPPER is required in production.",
    );
  }

  return "novera-development-pepper";
}

function hashVerificationCode(
  code: string,
): string {
  return createHash("sha256")
    .update(
      `${code}:${getVerificationCodePepper()}`,
    )
    .digest("hex");
}

function securelyCompareHashes(
  submittedHash: string,
  storedHash: string,
): boolean {
  try {
    const submittedBuffer = Buffer.from(
      submittedHash,
      "hex",
    );

    const storedBuffer = Buffer.from(
      storedHash,
      "hex",
    );

    if (
      submittedBuffer.length === 0 ||
      storedBuffer.length === 0 ||
      submittedBuffer.length !== storedBuffer.length
    ) {
      return false;
    }

    return timingSafeEqual(
      submittedBuffer,
      storedBuffer,
    );
  } catch {
    return false;
  }
}

async function readRequestBody(
  request: NextRequest,
): Promise<unknown> {
  const contentType =
    request.headers.get("content-type") ?? "";

  if (
    !contentType
      .toLowerCase()
      .includes("application/json")
  ) {
    throw new VerifyEmailRouteError({
      status: 415,
      message:
        "The request content type must be application/json.",
    });
  }

  const contentLengthHeader =
    request.headers.get("content-length");

  if (contentLengthHeader) {
    const contentLength = Number.parseInt(
      contentLengthHeader,
      10,
    );

    if (
      Number.isFinite(contentLength) &&
      contentLength > MAX_REQUEST_BODY_BYTES
    ) {
      throw new VerifyEmailRouteError({
        status: 413,
        message:
          "The verification request is too large.",
      });
    }
  }

  try {
    return await request.json();
  } catch {
    throw new VerifyEmailRouteError({
      status: 400,
      message:
        "The verification request contains invalid JSON.",
    });
  }
}

function formatValidationErrors(
  issues: Array<{
    path: PropertyKey[];
    message: string;
  }>,
): VerifyEmailFieldErrors {
  const fieldErrors: VerifyEmailFieldErrors = {};

  for (const issue of issues) {
    const fieldName = issue.path[0];

    if (
      fieldName !== "email" &&
      fieldName !== "code"
    ) {
      continue;
    }

    fieldErrors[fieldName] ??= [];
    fieldErrors[fieldName]?.push(issue.message);
  }

  return fieldErrors;
}

async function expireVerification(
  verificationId: string,
): Promise<void> {
  await prisma.emailVerification.updateMany({
    where: {
      id: verificationId,
      status: VerificationStatus.PENDING,
    },
    data: {
      status: VerificationStatus.EXPIRED,
    },
  });
}

async function registerFailedAttempt({
  verificationId,
  currentAttempts,
  maximumAttempts,
}: {
  verificationId: string;
  currentAttempts: number;
  maximumAttempts: number;
}): Promise<number> {
  const nextAttempts = currentAttempts + 1;

  const nextStatus =
    nextAttempts >= maximumAttempts
      ? VerificationStatus.FAILED
      : VerificationStatus.PENDING;

  await prisma.emailVerification.updateMany({
    where: {
      id: verificationId,
      status: VerificationStatus.PENDING,
    },
    data: {
      attempts: nextAttempts,
      status: nextStatus,
    },
  });

  return Math.max(
    maximumAttempts - nextAttempts,
    0,
  );
}

function getSuccessRedirectPath(): string {
  const configuredRedirect =
    process.env
      .EMAIL_VERIFICATION_SUCCESS_REDIRECT?.trim();

  if (
    configuredRedirect &&
    configuredRedirect.startsWith("/") &&
    !configuredRedirect.startsWith("//")
  ) {
    return configuredRedirect;
  }

  return "/dashboard";
}

async function verifyUserEmail({
  userId,
  verificationId,
  registrationToken,
}: {
  userId: string;
  verificationId: string;
  registrationToken: string | undefined;
}): Promise<boolean> {
  const verifiedAt = new Date();

  return prisma.$transaction(
    async (transaction) => {
      const verificationUpdate =
        await transaction.emailVerification.updateMany({
          where: {
            id: verificationId,
            userId,
            status: VerificationStatus.PENDING,
            expiresAt: {
              gt: verifiedAt,
            },
          },
          data: {
            status: VerificationStatus.VERIFIED,
            verifiedAt,
          },
        });

      if (verificationUpdate.count !== 1) {
        throw new VerifyEmailRouteError({
          status: 409,
          message:
            "This verification code is no longer valid. Request a new code and try again.",
          fieldErrors: {
            code: [
              "This verification code is no longer valid.",
            ],
          },
          codeExpired: true,
        });
      }

      await transaction.emailVerification.updateMany({
        where: {
          userId,
          id: {
            not: verificationId,
          },
          status: VerificationStatus.PENDING,
        },
        data: {
          status: VerificationStatus.CANCELLED,
        },
      });

      const updatedUser = await transaction.user.updateMany({
        where: {
          id: userId,
          status: UserStatus.PENDING_EMAIL_VERIFICATION,
          emailVerifiedAt: null,
        },
        data: {
          emailVerifiedAt: verifiedAt,
          status: UserStatus.PENDING_KYC,
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });
      if (updatedUser.count !== 1) {
        throw new VerifyEmailRouteError({ status: 409, message: "This account cannot be verified. Please contact support." });
      }

      if (!registrationToken || !/^[a-f0-9]{64}$/.test(registrationToken)) return false;
      const session = await transaction.session.updateMany({
        where: {
          userId,
          tokenHash: createHash("sha256").update(registrationToken).digest("hex"),
          status: SessionStatus.REVOKED,
          revokeReason: "REGISTRATION_PENDING",
          expiresAt: { gt: verifiedAt },
        },
        data: { status: SessionStatus.ACTIVE, revokeReason: null },
      });
      return session.count === 1;
    },
    {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,
    },
  );
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<VerifyEmailResponse>> {
  try {
    const requestBody =
      await readRequestBody(request);

    const validationResult =
      verifyEmailSchema.safeParse(requestBody);

    if (!validationResult.success) {
      return jsonResponse(
        {
          success: false,
          message:
            "Please review the verification information and try again.",
          fieldErrors: formatValidationErrors(
            validationResult.error.issues,
          ),
        },
        422,
      );
    }

    const email = normalizeEmail(
      validationResult.data.email,
    );

    const submittedCode =
      validationResult.data.code;

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          {
            normalizedEmail: email,
          },
          {
            email,
          },
        ],
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        normalizedEmail: true,
        emailVerifiedAt: true,
        status: true,
        emailVerifications: {
          where: {
            status: VerificationStatus.PENDING,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
          select: {
            id: true,
            codeHash: true,
            attempts: true,
            expiresAt: true,
            status: true,
          },
        },
      },
    });

    /*
     * This generic response prevents account enumeration.
     * It does not reveal whether an account exists.
     */
    if (!user) {
      return jsonResponse(
        {
          success: false,
          message:
            "The verification code is invalid or has expired.",
          fieldErrors: {
            code: [
              "The verification code is invalid or has expired.",
            ],
          },
        },
        400,
      );
    }

    if (user.emailVerifiedAt) {
      return jsonResponse(
        {
          success: true,
          message:
            "Your email address has already been verified.",
          redirectTo: getSuccessRedirectPath(),
        },
        200,
      );
    }

    const verification =
      user.emailVerifications[0];

    if (!verification) {
      return jsonResponse(
        {
          success: false,
          message:
            "No active verification code was found. Request a new code to continue.",
          fieldErrors: {
            code: [
              "Request a new verification code.",
            ],
          },
          codeExpired: true,
        },
        410,
      );
    }

    const now = new Date();

    if (verification.expiresAt <= now) {
      await expireVerification(
        verification.id,
      );

      return jsonResponse(
        {
          success: false,
          message:
            "This verification code has expired. Request a new code to continue.",
          fieldErrors: {
            code: [
              "This verification code has expired.",
            ],
          },
          codeExpired: true,
        },
        410,
      );
    }

    const maximumAttempts =
      getMaximumVerificationAttempts();

    if (
      verification.attempts >= maximumAttempts
    ) {
      await prisma.emailVerification.updateMany({
        where: {
          id: verification.id,
          status: VerificationStatus.PENDING,
        },
        data: {
          status: VerificationStatus.FAILED,
        },
      });

      return jsonResponse(
        {
          success: false,
          message:
            "Too many incorrect attempts. Request a new verification code.",
          fieldErrors: {
            code: [
              "Too many incorrect attempts. Request a new code.",
            ],
          },
          attemptsRemaining: 0,
        },
        429,
      );
    }

    const submittedCodeHash =
      hashVerificationCode(submittedCode);

    const codeIsValid = securelyCompareHashes(
      submittedCodeHash,
      verification.codeHash,
    );

    if (!codeIsValid) {
      const attemptsRemaining =
        await registerFailedAttempt({
          verificationId:
            verification.id,
          currentAttempts:
            verification.attempts,
          maximumAttempts,
        });

      if (attemptsRemaining === 0) {
        return jsonResponse(
          {
            success: false,
            message:
              "Too many incorrect attempts. Request a new verification code.",
            fieldErrors: {
              code: [
                "Too many incorrect attempts. Request a new code.",
              ],
            },
            attemptsRemaining: 0,
          },
          429,
        );
      }

      return jsonResponse(
        {
          success: false,
          message:
            "The verification code is incorrect.",
          fieldErrors: {
            code: [
              "The verification code is incorrect.",
            ],
          },
          attemptsRemaining,
        },
        400,
      );
    }

    const registrationToken = request.cookies.get("novera_registration")?.value;
    const signedIn = await verifyUserEmail({
      userId: user.id,
      verificationId:
        verification.id,
      registrationToken,
    });

    const response = jsonResponse(
      {
        success: true,
        message:
          "Your email address has been verified successfully.",
        redirectTo: signedIn ? "/kyc" : "/login",
      },
      200,
    );
    if (signedIn && registrationToken) {
      response.cookies.set({ name: getSessionCookieName(), value: registrationToken, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 24 * 60 * 60 });
    }
    response.cookies.delete("novera_registration");
    return response;
  } catch (error) {
    if (
      error instanceof VerifyEmailRouteError
    ) {
      return jsonResponse(
        {
          success: false,
          message: error.message,
          ...(error.fieldErrors
            ? {
                fieldErrors:
                  error.fieldErrors,
              }
            : {}),
          ...(typeof error.attemptsRemaining ===
          "number"
            ? {
                attemptsRemaining:
                  error.attemptsRemaining,
              }
            : {}),
          ...(typeof error.codeExpired ===
          "boolean"
            ? {
                codeExpired:
                  error.codeExpired,
              }
            : {}),
        },
        error.status,
      );
    }

    if (
      error instanceof
        Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return jsonResponse(
        {
          success: false,
          message:
            "A temporary verification conflict occurred. Please try again.",
        },
        409,
      );
    }

    console.error(
      "[VERIFY_EMAIL_ROUTE_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack:
              process.env.NODE_ENV ===
              "development"
                ? error.stack
                : undefined,
          }
        : error,
    );

    return jsonResponse(
      {
        success: false,
        message:
          "We could not verify your email address at this time. Please try again.",
      },
      500,
    );
  }
}

export function GET(): NextResponse<VerifyEmailResponse> {
  return jsonResponse(
    {
      success: false,
      message:
        "This endpoint only accepts POST requests.",
    },
    405,
  );
}
