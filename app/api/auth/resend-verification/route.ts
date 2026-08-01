import "server-only";

import { createHash, randomInt } from "node:crypto";

import {
  Prisma,
  VerificationStatus,
} from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const DEFAULT_CODE_EXPIRY_MINUTES = 10;
const MINIMUM_CODE_EXPIRY_MINUTES = 5;
const MAXIMUM_CODE_EXPIRY_MINUTES = 30;

const DEFAULT_RESEND_DELAY_SECONDS = 60;
const MINIMUM_RESEND_DELAY_SECONDS = 30;
const MAXIMUM_RESEND_DELAY_SECONDS = 300;

const MAXIMUM_REQUEST_BODY_BYTES = 8_000;

const resendVerificationSchema = z.object({
  email: z
    .string({
      error: "Email address is required.",
    })
    .trim()
    .toLowerCase()
    .min(1, "Email address is required.")
    .max(254, "Email address is too long.")
    .email("Enter a valid email address."),
});

type ResendVerificationInput = z.infer<
  typeof resendVerificationSchema
>;

type ResendVerificationFieldErrors = Partial<
  Record<keyof ResendVerificationInput, string[]>
>;

type ResendVerificationSuccessResponse = {
  success: true;
  message: string;
  retryAfterSeconds: number;
  verificationExpiresInMinutes: number;
  developmentVerificationCode?: string;
};

type ResendVerificationErrorResponse = {
  success: false;
  message: string;
  fieldErrors?: ResendVerificationFieldErrors;
  retryAfterSeconds?: number;
};

type ResendVerificationResponse =
  | ResendVerificationSuccessResponse
  | ResendVerificationErrorResponse;

type UserForVerification = {
  id: string;
  email: string;
  firstName: string;
  emailVerifiedAt: Date | null;
  emailVerifications: Array<{
    id: string;
    createdAt: Date;
    status: VerificationStatus;
  }>;
};

class ResendVerificationRouteError extends Error {
  readonly status: number;
  readonly fieldErrors?: ResendVerificationFieldErrors;
  readonly retryAfterSeconds?: number;

  constructor({
    message,
    status,
    fieldErrors,
    retryAfterSeconds,
  }: {
    message: string;
    status: number;
    fieldErrors?: ResendVerificationFieldErrors;
    retryAfterSeconds?: number;
  }) {
    super(message);

    this.name = "ResendVerificationRouteError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function jsonResponse(
  body: ResendVerificationResponse,
  status: number,
): NextResponse<ResendVerificationResponse> {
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
  const parsedValue = Number.parseInt(value ?? "", 10);

  if (!Number.isInteger(parsedValue)) {
    return fallback;
  }

  return Math.min(
    Math.max(parsedValue, minimum),
    maximum,
  );
}

function getVerificationExpiryMinutes(): number {
  return readBoundedInteger({
    value:
      process.env.EMAIL_VERIFICATION_EXPIRES_MINUTES,
    fallback: DEFAULT_CODE_EXPIRY_MINUTES,
    minimum: MINIMUM_CODE_EXPIRY_MINUTES,
    maximum: MAXIMUM_CODE_EXPIRY_MINUTES,
  });
}

function getResendDelaySeconds(): number {
  return readBoundedInteger({
    value:
      process.env.EMAIL_VERIFICATION_RESEND_DELAY_SECONDS,
    fallback: DEFAULT_RESEND_DELAY_SECONDS,
    minimum: MINIMUM_RESEND_DELAY_SECONDS,
    maximum: MAXIMUM_RESEND_DELAY_SECONDS,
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

function generateVerificationCode(): string {
  return randomInt(100_000, 1_000_000).toString();
}

function hashVerificationCode(code: string): string {
  return createHash("sha256")
    .update(`${code}:${getVerificationCodePepper()}`)
    .digest("hex");
}

function getVerificationExpirationDate(
  expiryMinutes: number,
): Date {
  return new Date(
    Date.now() + expiryMinutes * 60_000,
  );
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getApplicationName(): string {
  return process.env.APP_NAME?.trim() || "Novera Bank";
}

function getApplicationUrl(): string {
  const configuredUrl =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim();

  return (
    configuredUrl?.replace(/\/+$/, "") ||
    "http://localhost:3000"
  );
}

function getVerificationSender(): string {
  return (
    process.env.MAIL_FROM_VERIFICATION?.trim() ||
    process.env.MAIL_FROM_NOREPLY?.trim() ||
    "Novera Bank <noreply@noverabank.com>"
  );
}

function getSupportReplyTo(): string | undefined {
  return (
    process.env.MAIL_REPLY_TO_SUPPORT?.trim() ||
    process.env.SUPPORT_EMAIL?.trim() ||
    undefined
  );
}

function createVerificationEmailHtml({
  firstName,
  code,
  expiryMinutes,
}: {
  firstName: string;
  code: string;
  expiryMinutes: number;
}): string {
  const safeFirstName = escapeHtml(firstName);
  const safeCode = escapeHtml(code);
  const safeApplicationName = escapeHtml(
    getApplicationName(),
  );
  const safeVerificationUrl = escapeHtml(
    `${getApplicationUrl()}/verify-email`,
  );

  return `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1"
    />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
    <title>Your new verification code</title>
  </head>

  <body
    style="
      margin:0;
      padding:0;
      background-color:#f4f7fb;
      color:#0f172a;
      font-family:Arial,Helvetica,sans-serif;
    "
  >
    <div
      style="
        display:none;
        max-height:0;
        overflow:hidden;
        opacity:0;
      "
    >
      Your new ${safeApplicationName} verification code is
      ${safeCode}.
    </div>

    <table
      role="presentation"
      width="100%"
      cellspacing="0"
      cellpadding="0"
      border="0"
      style="
        width:100%;
        background-color:#f4f7fb;
      "
    >
      <tr>
        <td
          align="center"
          style="padding:32px 16px"
        >
          <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            border="0"
            style="
              width:100%;
              max-width:560px;
              overflow:hidden;
              border:1px solid #e2e8f0;
              border-radius:20px;
              background-color:#ffffff;
              box-shadow:0 16px 40px rgba(15,23,42,.08);
            "
          >
            <tr>
              <td
                align="center"
                style="
                  padding:28px 24px;
                  background-color:#06142b;
                "
              >
                <div
                  style="
                    color:#ffffff;
                    font-size:22px;
                    font-weight:800;
                    line-height:1.3;
                    letter-spacing:.02em;
                  "
                >
                  ${safeApplicationName}
                </div>
              </td>
            </tr>

            <tr>
              <td style="padding:30px 28px">
                <h1
                  style="
                    margin:0;
                    color:#0f172a;
                    font-size:24px;
                    font-weight:800;
                    line-height:1.35;
                  "
                >
                  Your new verification code
                </h1>

                <p
                  style="
                    margin:18px 0 0;
                    color:#475569;
                    font-size:15px;
                    line-height:1.7;
                  "
                >
                  Hello ${safeFirstName},
                </p>

                <p
                  style="
                    margin:10px 0 0;
                    color:#475569;
                    font-size:15px;
                    line-height:1.7;
                  "
                >
                  You requested a new code to verify your
                  email address. Use the code below to
                  continue activating your account.
                </p>

                <div
                  style="
                    margin:26px 0;
                    padding:22px 16px;
                    border:1px solid #bfdbfe;
                    border-radius:16px;
                    background-color:#eff6ff;
                    text-align:center;
                  "
                >
                  <div
                    style="
                      color:#1e3a8a;
                      font-size:12px;
                      font-weight:700;
                      line-height:1.5;
                      letter-spacing:.1em;
                      text-transform:uppercase;
                    "
                  >
                    Verification code
                  </div>

                  <div
                    style="
                      margin-top:10px;
                      color:#0b57d0;
                      font-size:36px;
                      font-weight:800;
                      line-height:1.2;
                      letter-spacing:.22em;
                    "
                  >
                    ${safeCode}
                  </div>
                </div>

                <p
                  style="
                    margin:0;
                    color:#475569;
                    font-size:14px;
                    line-height:1.7;
                  "
                >
                  This code expires in
                  <strong>${expiryMinutes} minutes</strong>.
                  Only the most recent code can be used.
                </p>

                <table
                  role="presentation"
                  width="100%"
                  cellspacing="0"
                  cellpadding="0"
                  border="0"
                  style="margin-top:24px"
                >
                  <tr>
                    <td align="center">
                      <a
                        href="${safeVerificationUrl}"
                        style="
                          display:inline-block;
                          padding:13px 22px;
                          border-radius:12px;
                          background-color:#0b57d0;
                          color:#ffffff;
                          font-size:14px;
                          font-weight:700;
                          line-height:1.4;
                          text-decoration:none;
                        "
                      >
                        Verify my email
                      </a>
                    </td>
                  </tr>
                </table>

                <div
                  style="
                    margin-top:24px;
                    padding:14px 16px;
                    border-radius:12px;
                    background-color:#f8fafc;
                    color:#64748b;
                    font-size:13px;
                    line-height:1.65;
                  "
                >
                  For your security, never share this code.
                  Novera Bank will never ask for it by phone,
                  chat or social media.
                </div>

                <p
                  style="
                    margin:20px 0 0;
                    color:#64748b;
                    font-size:13px;
                    line-height:1.7;
                  "
                >
                  If you did not request a new code, you can
                  safely ignore this message.
                </p>
              </td>
            </tr>

            <tr>
              <td
                align="center"
                style="
                  padding:20px 28px;
                  border-top:1px solid #e2e8f0;
                  background-color:#f8fafc;
                  color:#94a3b8;
                  font-size:12px;
                  line-height:1.6;
                "
              >
                Automated security message from
                ${safeApplicationName}.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `.trim();
}

function createVerificationEmailText({
  firstName,
  code,
  expiryMinutes,
}: {
  firstName: string;
  code: string;
  expiryMinutes: number;
}): string {
  return [
    `Hello ${firstName},`,
    "",
    "You requested a new code to verify your Novera Bank email address.",
    "",
    `Verification code: ${code}`,
    "",
    `This code expires in ${expiryMinutes} minutes.`,
    "Only the most recent verification code can be used.",
    "",
    "Never share this code with anyone.",
    "",
    `Continue at: ${getApplicationUrl()}/verify-email`,
    "",
    "If you did not request this code, you can safely ignore this email.",
  ].join("\n");
}

async function sendVerificationEmail({
  email,
  firstName,
  code,
  expiryMinutes,
}: {
  email: string;
  firstName: string;
  code: string;
  expiryMinutes: number;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    console.error(
      "[RESEND_VERIFICATION_EMAIL_ERROR] RESEND_API_KEY is not configured.",
    );

    return false;
  }

  const resend = new Resend(apiKey);

  try {
    const result = await resend.emails.send({
      from: getVerificationSender(),
      to: [email],
      subject: "Your new Novera Bank verification code",
      html: createVerificationEmailHtml({
        firstName,
        code,
        expiryMinutes,
      }),
      text: createVerificationEmailText({
        firstName,
        code,
        expiryMinutes,
      }),
      ...(getSupportReplyTo()
        ? {
            replyTo: getSupportReplyTo(),
          }
        : {}),
      headers: {
        "X-Entity-Ref-ID":
          `email-verification-${Date.now()}`,
      },
      tags: [
        {
          name: "category",
          value: "email-verification",
        },
      ],
    });

    if (result.error) {
      console.error(
        "[RESEND_VERIFICATION_PROVIDER_ERROR]",
        result.error,
      );

      return false;
    }

    return Boolean(result.data?.id);
  } catch (error) {
    console.error(
      "[RESEND_VERIFICATION_SEND_ERROR]",
      error instanceof Error
        ? error.message
        : error,
    );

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
    throw new ResendVerificationRouteError({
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
      contentLength > MAXIMUM_REQUEST_BODY_BYTES
    ) {
      throw new ResendVerificationRouteError({
        status: 413,
        message:
          "The verification request is too large.",
      });
    }
  }

  try {
    return await request.json();
  } catch {
    throw new ResendVerificationRouteError({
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
): ResendVerificationFieldErrors {
  const fieldErrors: ResendVerificationFieldErrors = {};

  for (const issue of issues) {
    if (issue.path[0] !== "email") {
      continue;
    }

    fieldErrors.email ??= [];
    fieldErrors.email.push(issue.message);
  }

  return fieldErrors;
}

function calculateRetryAfterSeconds({
  latestCodeCreatedAt,
  resendDelaySeconds,
}: {
  latestCodeCreatedAt: Date;
  resendDelaySeconds: number;
}): number {
  const elapsedMilliseconds =
    Date.now() - latestCodeCreatedAt.getTime();

  const remainingMilliseconds =
    resendDelaySeconds * 1_000 -
    elapsedMilliseconds;

  return Math.max(
    Math.ceil(remainingMilliseconds / 1_000),
    0,
  );
}

async function findUserForVerification(
  email: string,
): Promise<UserForVerification | null> {
  return prisma.user.findFirst({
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
      firstName: true,
      emailVerifiedAt: true,
      emailVerifications: {
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
        select: {
          id: true,
          createdAt: true,
          status: true,
        },
      },
    },
  });
}

async function createNewVerification({
  user,
  codeHash,
  expiresAt,
}: {
  user: UserForVerification;
  codeHash: string;
  expiresAt: Date;
}): Promise<string> {
  return prisma.$transaction(
    async (transaction) => {
      await transaction.emailVerification.updateMany({
        where: {
          userId: user.id,
          status: VerificationStatus.PENDING,
        },
        data: {
          status: VerificationStatus.EXPIRED,
        },
      });

      const verification =
        await transaction.emailVerification.create({
          data: {
            userId: user.id,
            email: user.email,
            codeHash,
            status: VerificationStatus.PENDING,
            attempts: 0,
            expiresAt,
            verifiedAt: null,
          },
          select: {
            id: true,
          },
        });

      return verification.id;
    },
    {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,
    },
  );
}

async function removeUndeliveredVerification(
  verificationId: string,
): Promise<void> {
  try {
    await prisma.emailVerification.deleteMany({
      where: {
        id: verificationId,
        status: VerificationStatus.PENDING,
      },
    });
  } catch (error) {
    console.error(
      "[RESEND_VERIFICATION_CLEANUP_ERROR]",
      error instanceof Error
        ? error.message
        : error,
    );
  }
}

export async function POST(
  request: NextRequest,
): Promise<
  NextResponse<ResendVerificationResponse>
> {
  try {
    const requestBody = await readRequestBody(request);

    const validationResult =
      resendVerificationSchema.safeParse(requestBody);

    if (!validationResult.success) {
      return jsonResponse(
        {
          success: false,
          message:
            "Please provide a valid email address.",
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

    const resendDelaySeconds =
      getResendDelaySeconds();

    const verificationExpiryMinutes =
      getVerificationExpiryMinutes();

    const user =
      await findUserForVerification(email);

    /*
     * A generic success response prevents account
     * enumeration by not revealing whether the email exists.
     */
    if (!user) {
      return jsonResponse(
        {
          success: true,
          message:
            "If an unverified account exists for this email address, a new verification code has been sent.",
          retryAfterSeconds:
            resendDelaySeconds,
          verificationExpiresInMinutes:
            verificationExpiryMinutes,
        },
        200,
      );
    }

    if (user.emailVerifiedAt) {
      return jsonResponse(
        {
          success: true,
          message:
            "This email address has already been verified. You can sign in to your account.",
          retryAfterSeconds:
            resendDelaySeconds,
          verificationExpiresInMinutes:
            verificationExpiryMinutes,
        },
        200,
      );
    }

    const latestVerification =
      user.emailVerifications[0];

    if (latestVerification) {
      const retryAfterSeconds =
        calculateRetryAfterSeconds({
          latestCodeCreatedAt:
            latestVerification.createdAt,
          resendDelaySeconds,
        });

      if (retryAfterSeconds > 0) {
        return jsonResponse(
          {
            success: false,
            message:
              "Please wait before requesting another verification code.",
            retryAfterSeconds,
          },
          429,
        );
      }
    }

    const verificationCode =
      generateVerificationCode();

    const verificationCodeHash =
      hashVerificationCode(
        verificationCode,
      );

    const verificationExpiresAt =
      getVerificationExpirationDate(
        verificationExpiryMinutes,
      );

    const verificationId =
      await createNewVerification({
        user,
        codeHash: verificationCodeHash,
        expiresAt:
          verificationExpiresAt,
      });

    const emailSent =
      await sendVerificationEmail({
        email: user.email,
        firstName: user.firstName,
        code: verificationCode,
        expiryMinutes:
          verificationExpiryMinutes,
      });

    if (!emailSent) {
      await removeUndeliveredVerification(
        verificationId,
      );

      return jsonResponse(
        {
          success: false,
          message:
            "We could not send the verification email at this time. Please wait a moment and try again.",
          retryAfterSeconds: 15,
        },
        503,
      );
    }

    return jsonResponse(
      {
        success: true,
        message:
          "A new verification code has been sent to your email address.",
        retryAfterSeconds:
          resendDelaySeconds,
        verificationExpiresInMinutes:
          verificationExpiryMinutes,
        ...(process.env.NODE_ENV !== "production"
          ? {
              developmentVerificationCode:
                verificationCode,
            }
          : {}),
      },
      200,
    );
  } catch (error) {
    if (
      error instanceof
      ResendVerificationRouteError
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
          ...(typeof error.retryAfterSeconds ===
          "number"
            ? {
                retryAfterSeconds:
                  error.retryAfterSeconds,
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
            "A temporary conflict occurred while generating the code. Please try again.",
          retryAfterSeconds: 5,
        },
        409,
      );
    }

    console.error(
      "[RESEND_VERIFICATION_ROUTE_ERROR]",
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
          "We could not send a new verification code at this time. Please try again later.",
      },
      500,
    );
  }
}

export function GET(): NextResponse<ResendVerificationResponse> {
  return jsonResponse(
    {
      success: false,
      message:
        "This endpoint only accepts POST requests.",
    },
    405,
  );
}