import "server-only";

import {
  createHash,
  randomInt,
  randomBytes,
} from "node:crypto";

import {
  Prisma,
  SessionStatus,
  UserRole,
  UserStatus,
  VerificationStatus,
} from "@prisma/client";
import { hash } from "bcryptjs";
import {
  NextRequest,
  NextResponse,
} from "next/server";
import { Resend } from "resend";

import { registrationSchema } from "@/lib/auth/registration-schema";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const DEFAULT_VERIFICATION_EXPIRY_MINUTES = 10;
const MINIMUM_VERIFICATION_EXPIRY_MINUTES = 5;
const MAXIMUM_VERIFICATION_EXPIRY_MINUTES = 30;

const DEFAULT_PASSWORD_HASH_ROUNDS = 12;
const MINIMUM_PASSWORD_HASH_ROUNDS = 10;
const MAXIMUM_PASSWORD_HASH_ROUNDS = 14;

const DEFAULT_TERMS_VERSION = "1.0";
const DEFAULT_PRIVACY_VERSION = "1.0";

const MAXIMUM_REQUEST_BODY_BYTES = 32_000;

type JsonRecord = Record<string, unknown>;

type RegistrationFieldName =
  | "firstName"
  | "lastName"
  | "countryCode"
  | "phone"
  | "email"
  | "city"
  | "address"
  | "postalCode"
  | "password"
  | "confirmPassword"
  | "acceptTerms";

type RegistrationFieldErrors = Partial<
  Record<RegistrationFieldName, string[]>
>;

type RegistrationSuccessResponse = {
  success: true;
  message: string;
  email: string;
  emailSent: boolean;
  verificationExpiresInMinutes: number;
  developmentVerificationCode?: string;
};

type RegistrationErrorResponse = {
  success: false;
  message: string;
  fieldErrors?: RegistrationFieldErrors;
};

type RegistrationResponse =
  | RegistrationSuccessResponse
  | RegistrationErrorResponse;

type CreatedRegistration = {
  userId: string;
  email: string;
  firstName: string;
};

class RegistrationRouteError extends Error {
  readonly status: number;
  readonly fieldErrors?: RegistrationFieldErrors;

  constructor({
    message,
    status,
    fieldErrors,
  }: {
    message: string;
    status: number;
    fieldErrors?: RegistrationFieldErrors;
  }) {
    super(message);

    this.name = "RegistrationRouteError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function jsonResponse(
  body: RegistrationResponse,
  status: number,
): NextResponse<RegistrationResponse> {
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

function normalizeText(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ");
}

function normalizeEmail(value: string): string {
  return value
    .trim()
    .toLowerCase();
}

function normalizeCountryCode(value: string): string {
  return value
    .trim()
    .toUpperCase();
}

function normalizePhone(value: string): string {
  const normalizedValue = value
    .trim()
    .replace(/[()\s.-]/g, "");

  if (!normalizedValue) {
    return "";
  }

  if (normalizedValue.startsWith("00")) {
    return `+${normalizedValue.slice(2)}`;
  }

  return normalizedValue;
}

function normalizePostalCode(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/\s+/g, " ");
}

function normalizeAddress(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ");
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

function getVerificationExpiryMinutes(): number {
  return readBoundedInteger({
    value:
      process.env.EMAIL_VERIFICATION_EXPIRES_MINUTES,
    fallback:
      DEFAULT_VERIFICATION_EXPIRY_MINUTES,
    minimum:
      MINIMUM_VERIFICATION_EXPIRY_MINUTES,
    maximum:
      MAXIMUM_VERIFICATION_EXPIRY_MINUTES,
  });
}

function getPasswordHashRounds(): number {
  return readBoundedInteger({
    value:
      process.env.PASSWORD_HASH_ROUNDS,
    fallback:
      DEFAULT_PASSWORD_HASH_ROUNDS,
    minimum:
      MINIMUM_PASSWORD_HASH_ROUNDS,
    maximum:
      MAXIMUM_PASSWORD_HASH_ROUNDS,
  });
}

function generateVerificationCode(): string {
  return randomInt(
    100_000,
    1_000_000,
  ).toString();
}

function hashVerificationCode(
  code: string,
): string {
  const pepper =
    process.env.EMAIL_VERIFICATION_CODE_PEPPER?.trim();

  if (
    process.env.NODE_ENV === "production" &&
    !pepper
  ) {
    throw new Error(
      "EMAIL_VERIFICATION_CODE_PEPPER is required in production.",
    );
  }

  return createHash("sha256")
    .update(
      `${code}:${pepper ?? "novera-development-pepper"}`,
    )
    .digest("hex");
}

function getVerificationExpirationDate(
  expiryMinutes: number,
): Date {
  return new Date(
    Date.now() + expiryMinutes * 60_000,
  );
}

function getClientIpAddress(
  request: NextRequest,
): string | null {
  const forwardedFor =
    request.headers.get("x-forwarded-for");

  const candidate =
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers
      .get("x-real-ip")
      ?.trim() ||
    request.headers
      .get("cf-connecting-ip")
      ?.trim() ||
    null;

  if (!candidate) {
    return null;
  }

  const isIpv4 =
    /^(?:\d{1,3}\.){3}\d{1,3}$/.test(candidate);

  const isIpv6 =
    /^[0-9a-fA-F:]+$/.test(candidate) &&
    candidate.includes(":");

  if (!isIpv4 && !isIpv6) {
    return null;
  }

  if (isIpv4) {
    const segments = candidate
      .split(".")
      .map((segment) =>
        Number.parseInt(segment, 10),
      );

    const isValidIpv4 =
      segments.length === 4 &&
      segments.every(
        (segment) =>
          Number.isInteger(segment) &&
          segment >= 0 &&
          segment <= 255,
      );

    if (!isValidIpv4) {
      return null;
    }
  }

  return candidate;
}

function getUserAgent(
  request: NextRequest,
): string | null {
  const userAgent =
    request.headers
      .get("user-agent")
      ?.trim();

  if (!userAgent) {
    return null;
  }

  return userAgent.slice(0, 2_000);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getVerificationEmailFrom(): string {
  return (
    process.env.MAIL_FROM_VERIFICATION?.trim() ||
    process.env.MAIL_FROM_NOREPLY?.trim() ||
    "Novera Bank <noreply@noverabank.com>"
  );
}

function getApplicationName(): string {
  return (
    process.env.APP_NAME?.trim() ||
    "Novera Bank"
  );
}

function getApplicationUrl(): string {
  const configuredUrl =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}

function createVerificationEmailHtml({
  firstName,
  verificationCode,
  expiryMinutes,
}: {
  firstName: string;
  verificationCode: string;
  expiryMinutes: number;
}): string {
  const safeFirstName = escapeHtml(firstName);
  const safeCode = escapeHtml(verificationCode);
  const applicationName = escapeHtml(
    getApplicationName(),
  );
  const applicationUrl = escapeHtml(
    getApplicationUrl(),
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
    <meta
      name="color-scheme"
      content="light"
    />
    <title>Verify your email address</title>
  </head>

  <body
    style="
      margin:0;
      padding:0;
      background:#f4f7fb;
      color:#0f172a;
      font-family:Arial,Helvetica,sans-serif;
    "
  >
    <table
      role="presentation"
      width="100%"
      cellspacing="0"
      cellpadding="0"
      border="0"
      style="background:#f4f7fb"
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
              background:#ffffff;
              border:1px solid #e2e8f0;
              border-radius:20px;
              box-shadow:0 16px 40px rgba(15,23,42,.08);
            "
          >
            <tr>
              <td
                style="
                  padding:28px 28px 22px;
                  background:#06142b;
                  text-align:center;
                "
              >
                <div
                  style="
                    color:#ffffff;
                    font-size:22px;
                    font-weight:800;
                    letter-spacing:.02em;
                  "
                >
                  ${applicationName}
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
                    line-height:1.3;
                  "
                >
                  Verify your email address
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
                  Enter the verification code below to
                  complete the creation of your Novera Bank
                  account.
                </p>

                <div
                  style="
                    margin:26px 0;
                    padding:20px;
                    border:1px solid #bfdbfe;
                    border-radius:16px;
                    background:#eff6ff;
                    text-align:center;
                  "
                >
                  <div
                    style="
                      color:#1e3a8a;
                      font-size:13px;
                      font-weight:700;
                      letter-spacing:.08em;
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
                  Do not share it with anyone, including a
                  person claiming to work for Novera Bank.
                </p>

                <p
                  style="
                    margin:18px 0 0;
                    color:#64748b;
                    font-size:13px;
                    line-height:1.7;
                  "
                >
                  You can continue your registration at
                  <a
                    href="${applicationUrl}/verify-email"
                    style="color:#0b57d0;text-decoration:none"
                  >
                    ${applicationUrl}/verify-email
                  </a>.
                </p>

                <p
                  style="
                    margin:18px 0 0;
                    color:#64748b;
                    font-size:13px;
                    line-height:1.7;
                  "
                >
                  If you did not request this account, you can
                  safely ignore this email.
                </p>
              </td>
            </tr>

            <tr>
              <td
                style="
                  padding:20px 28px;
                  border-top:1px solid #e2e8f0;
                  background:#f8fafc;
                  color:#94a3b8;
                  font-size:12px;
                  line-height:1.6;
                  text-align:center;
                "
              >
                This is an automated security message from
                ${applicationName}.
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
  verificationCode,
  expiryMinutes,
}: {
  firstName: string;
  verificationCode: string;
  expiryMinutes: number;
}): string {
  return [
    `Hello ${firstName},`,
    "",
    "Use the following code to verify your Novera Bank email address:",
    "",
    verificationCode,
    "",
    `This code expires in ${expiryMinutes} minutes.`,
    "Do not share this code with anyone.",
    "",
    "If you did not request this account, you can ignore this email.",
  ].join("\n");
}

async function sendVerificationEmail({
  email,
  firstName,
  verificationCode,
  expiryMinutes,
}: {
  email: string;
  firstName: string;
  verificationCode: string;
  expiryMinutes: number;
}): Promise<boolean> {
  const apiKey =
    process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    console.error(
      "[REGISTER_EMAIL_ERROR] RESEND_API_KEY is not configured.",
    );

    return false;
  }

  const resend = new Resend(apiKey);

  try {
    const result = await resend.emails.send({
      from: getVerificationEmailFrom(),
      to: email,
      subject:
        "Verify your Novera Bank email address",
      html: createVerificationEmailHtml({
        firstName,
        verificationCode,
        expiryMinutes,
      }),
      text: createVerificationEmailText({
        firstName,
        verificationCode,
        expiryMinutes,
      }),
      headers: {
        "X-Entity-Ref-ID": `registration-${Date.now()}`,
      },
    });

    if (result.error) {
      console.error(
        "[REGISTER_EMAIL_PROVIDER_ERROR]",
        result.error,
      );

      return false;
    }

    return Boolean(result.data?.id);
  } catch (error) {
    console.error(
      "[REGISTER_EMAIL_SEND_ERROR]",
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
    throw new RegistrationRouteError({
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
      throw new RegistrationRouteError({
        status: 413,
        message:
          "The registration request is too large.",
      });
    }
  }

  try {
    return await request.json();
  } catch {
    throw new RegistrationRouteError({
      status: 400,
      message:
        "The registration request contains invalid JSON.",
    });
  }
}

function formatValidationErrors(
  issues: Array<{
    path: PropertyKey[];
    message: string;
  }>,
): RegistrationFieldErrors {
  const fieldErrors: RegistrationFieldErrors = {};

  for (const issue of issues) {
    const fieldName = issue.path[0];

    if (typeof fieldName !== "string") {
      continue;
    }

    if (
      ![
        "firstName",
        "lastName",
        "countryCode",
        "phone",
        "email",
        "city",
        "address",
        "postalCode",
        "password",
        "confirmPassword",
        "acceptTerms",
      ].includes(fieldName)
    ) {
      continue;
    }

    const typedFieldName =
      fieldName as RegistrationFieldName;

    fieldErrors[typedFieldName] ??= [];
    fieldErrors[typedFieldName]?.push(
      issue.message,
    );
  }

  return fieldErrors;
}

async function ensureRegistrationIsAvailable({
  normalizedEmail,
  phone,
}: {
  normalizedEmail: string;
  phone: string;
}): Promise<void> {
  const existingUsers = await prisma.user.findMany({
    where: {
      OR: [
        {
          normalizedEmail,
        },
        {
          email: normalizedEmail,
        },
        {
          phone,
        },
      ],
    },
    select: {
      id: true,
      email: true,
      normalizedEmail: true,
      phone: true,
      status: true,
      emailVerifiedAt: true,
      deletedAt: true,
    },
    take: 3,
  });

  const emailExists = existingUsers.some(
    (user) =>
      user.normalizedEmail === normalizedEmail ||
      user.email.toLowerCase() ===
        normalizedEmail,
  );

  const phoneExists = existingUsers.some(
    (user) => user.phone === phone,
  );

  const fieldErrors: RegistrationFieldErrors = {};

  if (emailExists) {
    fieldErrors.email = [
      "An account already exists with this email address.",
    ];
  }

  if (phoneExists) {
    fieldErrors.phone = [
      "An account already exists with this phone number.",
    ];
  }

  if (
    fieldErrors.email ||
    fieldErrors.phone
  ) {
    throw new RegistrationRouteError({
      status: 409,
      message:
        "An account already exists with some of the information provided.",
      fieldErrors,
    });
  }
}

async function createRegistration({
  firstName,
  lastName,
  email,
  normalizedEmail,
  phone,
  countryCode,
  city,
  address,
  postalCode,
  passwordHash,
  verificationCodeHash,
  verificationExpiresAt,
  registrationTokenHash,
  ipAddress,
  userAgent,
}: {
  firstName: string;
  lastName: string;
  email: string;
  normalizedEmail: string;
  phone: string;
  countryCode: string;
  city: string;
  address: string;
  postalCode: string;
  passwordHash: string;
  verificationCodeHash: string;
  verificationExpiresAt: Date;
  registrationTokenHash: string;
  ipAddress: string | null;
  userAgent: string | null;
}): Promise<CreatedRegistration> {
  const acceptedAt = new Date();

  const termsVersion =
    process.env.TERMS_VERSION?.trim() ||
    DEFAULT_TERMS_VERSION;

  const privacyVersion =
    process.env.PRIVACY_POLICY_VERSION?.trim() ||
    DEFAULT_PRIVACY_VERSION;

  return prisma.$transaction(
    async (transaction) => {
      const user = await transaction.user.create({
        data: {
          firstName,
          lastName,
          email,
          normalizedEmail,
          phone,
          phoneCountryCode: null,
          passwordHash,
          role: UserRole.CUSTOMER,
          status:
            UserStatus.PENDING_EMAIL_VERIFICATION,
          preferredLanguage: "en",
          timezone: "UTC",
          countryCode,
          emailVerifiedAt: null,
          phoneVerifiedAt: null,
          termsAcceptedAt: acceptedAt,
          privacyAcceptedAt: acceptedAt,
          marketingConsent: false,
          marketingConsentUpdatedAt: null,

          addresses: {
            create: {
              label: "Home",
              line1: address,
              line2: null,
              city,
              stateRegion: null,
              postalCode,
              countryCode,
              isPrimary: true,
              isVerified: false,
              verifiedAt: null,
            },
          },

          emailVerifications: {
            create: {
              email,
              codeHash: verificationCodeHash,
              status:
                VerificationStatus.PENDING,
              attempts: 0,
              expiresAt:
                verificationExpiresAt,
              verifiedAt: null,
            },
          },

          sessions: {
            create: {
              tokenHash: registrationTokenHash,
              status: SessionStatus.REVOKED,
              revokeReason: "REGISTRATION_PENDING",
              expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            },
          },

          consents: {
            create: [
              {
                consentType: "TERMS_OF_SERVICE",
                version: termsVersion,
                granted: true,
                ipAddress,
                userAgent,
                grantedAt: acceptedAt,
                withdrawnAt: null,
              },
              {
                consentType: "PRIVACY_POLICY",
                version: privacyVersion,
                granted: true,
                ipAddress,
                userAgent,
                grantedAt: acceptedAt,
                withdrawnAt: null,
              },
            ],
          },
        },

        select: {
          id: true,
          email: true,
          firstName: true,
        },
      });

      return {
        userId: user.id,
        email: user.email,
        firstName: user.firstName,
      };
    },
    {
      isolationLevel:
        Prisma.TransactionIsolationLevel.Serializable,
    },
  );
}

async function markVerificationDeliveryFailure(
  userId: string,
): Promise<void> {
  try {
    await prisma.emailVerification.updateMany({
      where: {
        userId,
        status: VerificationStatus.PENDING,
      },
      data: {
        status: VerificationStatus.FAILED,
      },
    });
  } catch (error) {
    console.error(
      "[REGISTER_VERIFICATION_STATUS_UPDATE_ERROR]",
      error instanceof Error
        ? error.message
        : error,
    );
  }
}

function isPrismaUniqueConstraintError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof
      Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

function getUniqueConstraintFieldErrors(
  error: Prisma.PrismaClientKnownRequestError,
): RegistrationFieldErrors {
  const target = error.meta?.target;

  const targetFields = Array.isArray(target)
    ? target.map(String)
    : typeof target === "string"
      ? [target]
      : [];

  const fieldErrors: RegistrationFieldErrors = {};

  if (
    targetFields.some((field) =>
      ["email", "normalizedEmail"].includes(
        field,
      ),
    )
  ) {
    fieldErrors.email = [
      "An account already exists with this email address.",
    ];
  }

  if (targetFields.includes("phone")) {
    fieldErrors.phone = [
      "An account already exists with this phone number.",
    ];
  }

  return fieldErrors;
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<RegistrationResponse>> {
  try {
    const requestBody =
      await readRequestBody(request);

    const validationResult =
      registrationSchema.safeParse(requestBody);

    if (!validationResult.success) {
      return jsonResponse(
        {
          success: false,
          message:
            "Please review the highlighted information and try again.",
          fieldErrors:
            formatValidationErrors(
              validationResult.error.issues,
            ),
        },
        422,
      );
    }

    const input = validationResult.data;

    const firstName = normalizeText(
      input.firstName,
    );
    const lastName = normalizeText(
      input.lastName,
    );
    const normalizedEmail = normalizeEmail(
      input.email,
    );
    const email = normalizedEmail;
    const phone = normalizePhone(
      input.phone,
    );
    const countryCode =
      normalizeCountryCode(
        input.countryCode,
      );
    const city = normalizeText(
      input.city,
    );
    const address = normalizeAddress(
      input.address,
    );
    const postalCode =
      normalizePostalCode(
        input.postalCode,
      );

    if (!firstName) {
      throw new RegistrationRouteError({
        status: 422,
        message:
          "Please provide your first name.",
        fieldErrors: {
          firstName: [
            "First name is required.",
          ],
        },
      });
    }

    if (!lastName) {
      throw new RegistrationRouteError({
        status: 422,
        message:
          "Please provide your last name.",
        fieldErrors: {
          lastName: [
            "Last name is required.",
          ],
        },
      });
    }

    if (!phone) {
      throw new RegistrationRouteError({
        status: 422,
        message:
          "Please provide your phone number.",
        fieldErrors: {
          phone: [
            "Phone number is required.",
          ],
        },
      });
    }

    if (!/^[A-Z]{2}$/.test(countryCode)) {
      throw new RegistrationRouteError({
        status: 422,
        message:
          "Please select a valid country.",
        fieldErrors: {
          countryCode: [
            "A valid country is required.",
          ],
        },
      });
    }

    if (input.acceptTerms !== true) {
      throw new RegistrationRouteError({
        status: 422,
        message:
          "You must accept the legal terms before creating your account.",
        fieldErrors: {
          acceptTerms: [
            "You must accept the Terms of Service and Privacy Policy.",
          ],
        },
      });
    }

    await ensureRegistrationIsAvailable({
      normalizedEmail,
      phone,
    });

    const passwordHash = await hash(
      input.password,
      getPasswordHashRounds(),
    );

    const verificationCode =
      generateVerificationCode();

    const verificationCodeHash =
      hashVerificationCode(
        verificationCode,
      );

    const verificationExpiryMinutes =
      getVerificationExpiryMinutes();

    const verificationExpiresAt =
      getVerificationExpirationDate(
        verificationExpiryMinutes,
      );

    const registrationToken = randomBytes(32).toString("hex");
    const registration =
      await createRegistration({
        firstName,
        lastName,
        email,
        normalizedEmail,
        phone,
        countryCode,
        city,
        address,
        postalCode,
        passwordHash,
        verificationCodeHash,
        verificationExpiresAt,
        registrationTokenHash: createHash("sha256").update(registrationToken).digest("hex"),
        ipAddress:
          getClientIpAddress(request),
        userAgent:
          getUserAgent(request),
      });

    const emailSent =
      await sendVerificationEmail({
        email: registration.email,
        firstName:
          registration.firstName,
        verificationCode,
        expiryMinutes:
          verificationExpiryMinutes,
      });

    if (!emailSent) {
      await markVerificationDeliveryFailure(
        registration.userId,
      );
    }

    const response = jsonResponse(
      {
        success: true,
        message: emailSent
          ? "Your account has been created. Check your email for the verification code."
          : "Your account has been created, but the verification email could not be delivered. Use the resend option on the verification page.",
        email: registration.email,
        emailSent,
        verificationExpiresInMinutes:
          verificationExpiryMinutes,
        ...(process.env.NODE_ENV !==
        "production"
          ? {
              developmentVerificationCode:
                verificationCode,
            }
          : {}),
      },
      201,
    );
    response.cookies.set({
      name: "novera_registration",
      value: registrationToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });
    return response;
  } catch (error) {
    if (
      error instanceof
      RegistrationRouteError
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
        },
        error.status,
      );
    }

    if (
      isPrismaUniqueConstraintError(
        error,
      )
    ) {
      const fieldErrors =
        getUniqueConstraintFieldErrors(
          error,
        );

      return jsonResponse(
        {
          success: false,
          message:
            "An account already exists with some of the information provided.",
          ...(Object.keys(fieldErrors)
            .length > 0
            ? {
                fieldErrors,
              }
            : {}),
        },
        409,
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
            "The registration could not be completed because of a temporary conflict. Please try again.",
        },
        409,
      );
    }

    console.error(
      "[REGISTER_ROUTE_ERROR]",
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
          "We could not create your account at this time. Please try again later.",
      },
      500,
    );
  }
}

export function GET(): NextResponse<RegistrationErrorResponse> {
  return jsonResponse(
    {
      success: false,
      message:
        "This endpoint only accepts POST requests.",
    },
    405,
  ) as NextResponse<RegistrationErrorResponse>;
}
