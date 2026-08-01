import {
  createHash,
  randomBytes,
} from "node:crypto";

import {
  DeviceStatus,
  LoginResult,
  Prisma,
  SessionStatus,
  UserRole,
  UserStatus,
} from "@prisma/client";
import { compare } from "bcryptjs";
import {
  NextRequest,
  NextResponse,
} from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
 * CONFIGURATION
 * ======================================================= */

const DEFAULT_SESSION_COOKIE_NAME =
  "novera_session";

const DEFAULT_STANDARD_SESSION_DAYS = 1;
const DEFAULT_REMEMBER_SESSION_DAYS = 30;

const DEFAULT_MAX_LOGIN_ATTEMPTS = 5;
const DEFAULT_LOGIN_WINDOW_MINUTES = 15;
const DEFAULT_ACCOUNT_LOCK_MINUTES = 15;

const MAX_REQUEST_BODY_BYTES = 16_384;
const MAX_USER_AGENT_LENGTH = 2_000;
const MAX_DEVICE_NAME_LENGTH = 120;
const MAX_PLATFORM_LENGTH = 80;
const MAX_BROWSER_LENGTH = 80;
const MAX_FAILURE_REASON_LENGTH = 255;

/**
 * Used only when no user exists.
 * It helps reduce timing differences between an existing and
 * non-existing account.
 */
const DUMMY_PASSWORD_HASH =
  "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxQ7PXiQXqt4RMwB5QH7znI9KX";

/* =========================================================
 * VALIDATION
 * ======================================================= */

const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(
        1,
        "Email address is required.",
      )
      .max(
        320,
        "Email address must not exceed 320 characters.",
      )
      .email(
        "Please enter a valid email address.",
      )
      .transform((value) =>
        value.toLowerCase(),
      ),

    password: z
      .string()
      .min(
        1,
        "Password is required.",
      )
      .max(
        128,
        "Password must not exceed 128 characters.",
      ),

    rememberMe: z
      .boolean()
      .optional()
      .default(false),

    deviceFingerprint: z
      .string()
      .trim()
      .min(
        16,
        "The device fingerprint is invalid.",
      )
      .max(
        512,
        "The device fingerprint is too long.",
      )
      .optional(),

    deviceName: z
      .string()
      .trim()
      .max(
        MAX_DEVICE_NAME_LENGTH,
        "The device name is too long.",
      )
      .optional(),

    platform: z
      .string()
      .trim()
      .max(
        MAX_PLATFORM_LENGTH,
        "The platform name is too long.",
      )
      .optional(),

    browser: z
      .string()
      .trim()
      .max(
        MAX_BROWSER_LENGTH,
        "The browser name is too long.",
      )
      .optional(),
  })
  .strict();

type LoginInput = z.infer<
  typeof loginSchema
>;

type LoginFieldName =
  | "email"
  | "password"
  | "rememberMe"
  | "deviceFingerprint"
  | "deviceName"
  | "platform"
  | "browser";

type LoginFieldErrors = Partial<
  Record<LoginFieldName, string[]>
>;

type LoginSuccessResponse = {
  success: true;
  message: string;
  redirectTo: string;

  user: {
    id: string;
    publicId: string;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
    status: UserStatus;
  };

  session: {
    expiresAt: string;
    rememberMe: boolean;
  };
};

type LoginErrorResponse = {
  success: false;
  code: string;
  message: string;

  fieldErrors?: LoginFieldErrors;

  requiresEmailVerification?: boolean;
  requiresTwoFactor?: boolean;

  email?: string;
  redirectTo?: string;
  retryAfterSeconds?: number;
};

type LoginResponse =
  | LoginSuccessResponse
  | LoginErrorResponse;

type ClientContext = {
  ipAddress: string | null;
  userAgent: string | null;
  countryCode: string | null;
  city: string | null;

  fingerprintHash: string;
  deviceName: string;
  platform: string | null;
  browser: string | null;
};

type AuthenticatedSessionResult = {
  rawToken: string;
  expiresAt: Date;
  deviceId: string;
};

/* =========================================================
 * CUSTOM ERROR
 * ======================================================= */

class LoginRouteError extends Error {
  readonly code: string;
  readonly statusCode: number;
  readonly loginResult?: LoginResult;
  readonly userId?: string | null;
  readonly deviceId?: string | null;

  constructor({
    code,
    message,
    statusCode,
    loginResult,
    userId,
    deviceId,
  }: {
    code: string;
    message: string;
    statusCode: number;
    loginResult?: LoginResult;
    userId?: string | null;
    deviceId?: string | null;
  }) {
    super(message);

    this.name = "LoginRouteError";
    this.code = code;
    this.statusCode = statusCode;
    this.loginResult = loginResult;
    this.userId = userId;
    this.deviceId = deviceId;
  }
}

/* =========================================================
 * ENVIRONMENT HELPERS
 * ======================================================= */

function getIntegerEnvironmentValue({
  name,
  fallback,
  minimum,
  maximum,
}: {
  name: string;
  fallback: number;
  minimum: number;
  maximum: number;
}): number {
  const rawValue =
    process.env[name]?.trim();

  if (!rawValue) {
    return fallback;
  }

  const parsedValue =
    Number.parseInt(rawValue, 10);

  if (!Number.isFinite(parsedValue)) {
    return fallback;
  }

  return Math.min(
    Math.max(parsedValue, minimum),
    maximum,
  );
}

function getSessionCookieName(): string {
  return (
    process.env
      .SESSION_COOKIE_NAME?.trim() ||
    DEFAULT_SESSION_COOKIE_NAME
  );
}

function getStandardSessionDays(): number {
  return getIntegerEnvironmentValue({
    name: "SESSION_STANDARD_DAYS",
    fallback:
      DEFAULT_STANDARD_SESSION_DAYS,
    minimum: 1,
    maximum: 30,
  });
}

function getRememberSessionDays(): number {
  return getIntegerEnvironmentValue({
    name: "SESSION_REMEMBER_DAYS",
    fallback:
      DEFAULT_REMEMBER_SESSION_DAYS,
    minimum: 1,
    maximum: 365,
  });
}

function getMaximumLoginAttempts(): number {
  return getIntegerEnvironmentValue({
    name: "LOGIN_MAX_ATTEMPTS",
    fallback:
      DEFAULT_MAX_LOGIN_ATTEMPTS,
    minimum: 2,
    maximum: 50,
  });
}

function getLoginWindowMinutes(): number {
  return getIntegerEnvironmentValue({
    name:
      "LOGIN_RATE_LIMIT_WINDOW_MINUTES",
    fallback:
      DEFAULT_LOGIN_WINDOW_MINUTES,
    minimum: 1,
    maximum: 1_440,
  });
}

function getAccountLockMinutes(): number {
  return getIntegerEnvironmentValue({
    name: "LOGIN_LOCK_MINUTES",
    fallback:
      DEFAULT_ACCOUNT_LOCK_MINUTES,
    minimum: 1,
    maximum: 1_440,
  });
}

/* =========================================================
 * GENERIC HELPERS
 * ======================================================= */

function addMinutes(
  date: Date,
  minutes: number,
): Date {
  return new Date(
    date.getTime() +
      minutes * 60 * 1_000,
  );
}

function addDays(
  date: Date,
  days: number,
): Date {
  return new Date(
    date.getTime() +
      days * 24 * 60 * 60 * 1_000,
  );
}

function hashValue(
  value: string,
): string {
  return createHash("sha256")
    .update(value)
    .digest("hex");
}

function generateSessionToken(): string {
  return randomBytes(48).toString(
    "base64url",
  );
}

function normalizeOptionalText(
  value: string | null | undefined,
  maximumLength: number,
): string | null {
  const normalized =
    value?.trim() ?? "";

  if (!normalized) {
    return null;
  }

  return normalized.slice(
    0,
    maximumLength,
  );
}

function normalizeFailureReason(
  value: string,
): string {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .slice(
      0,
      MAX_FAILURE_REASON_LENGTH,
    );
}

function createJsonResponse(
  body: LoginResponse,
  status: number,
  additionalHeaders?: HeadersInit,
): NextResponse {
  return NextResponse.json(body, {
    status,

    headers: {
      "Cache-Control":
        "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
      "X-Content-Type-Options":
        "nosniff",
      "Referrer-Policy":
        "no-referrer",
      "Permissions-Policy":
        "camera=(), microphone=(), geolocation=()",
      ...additionalHeaders,
    },
  });
}

function formatValidationErrors(
  error: z.ZodError,
): LoginFieldErrors {
  const fieldErrors: LoginFieldErrors =
    {};

  const validFieldNames =
    new Set<LoginFieldName>([
      "email",
      "password",
      "rememberMe",
      "deviceFingerprint",
      "deviceName",
      "platform",
      "browser",
    ]);

  for (const issue of error.issues) {
    const fieldName = issue.path[0];

    if (
      typeof fieldName !== "string" ||
      !validFieldNames.has(
        fieldName as LoginFieldName,
      )
    ) {
      continue;
    }

    const typedFieldName =
      fieldName as LoginFieldName;

    const existingMessages =
      fieldErrors[typedFieldName] ?? [];

    if (
      !existingMessages.includes(
        issue.message,
      )
    ) {
      existingMessages.push(
        issue.message,
      );
    }

    fieldErrors[typedFieldName] =
      existingMessages;
  }

  return fieldErrors;
}

/* =========================================================
 * REQUEST BODY
 * ======================================================= */

async function readRequestBody(
  request: NextRequest,
): Promise<unknown> {
  const contentType =
    request.headers
      .get("content-type")
      ?.toLowerCase() ?? "";

  if (
    !contentType.includes(
      "application/json",
    )
  ) {
    throw new LoginRouteError({
      code:
        "UNSUPPORTED_CONTENT_TYPE",
      message:
        "The request must use application/json.",
      statusCode: 415,
    });
  }

  const contentLengthHeader =
    request.headers.get(
      "content-length",
    );

  if (contentLengthHeader) {
    const contentLength =
      Number.parseInt(
        contentLengthHeader,
        10,
      );

    if (
      Number.isFinite(
        contentLength,
      ) &&
      contentLength >
        MAX_REQUEST_BODY_BYTES
    ) {
      throw new LoginRouteError({
        code: "REQUEST_TOO_LARGE",
        message:
          "The login request is too large.",
        statusCode: 413,
      });
    }
  }

  const rawBody =
    await request.text();

  if (
    Buffer.byteLength(
      rawBody,
      "utf8",
    ) > MAX_REQUEST_BODY_BYTES
  ) {
    throw new LoginRouteError({
      code: "REQUEST_TOO_LARGE",
      message:
        "The login request is too large.",
      statusCode: 413,
    });
  }

  if (!rawBody.trim()) {
    throw new LoginRouteError({
      code: "EMPTY_REQUEST_BODY",
      message:
        "Login information is required.",
      statusCode: 400,
    });
  }

  try {
    return JSON.parse(rawBody);
  } catch {
    throw new LoginRouteError({
      code: "INVALID_JSON",
      message:
        "The request contains invalid JSON.",
      statusCode: 400,
    });
  }
}

/* =========================================================
 * CLIENT CONTEXT
 * ======================================================= */

function getFirstHeaderValue(
  value: string | null,
): string | null {
  if (!value) {
    return null;
  }

  const firstValue =
    value.split(",")[0]?.trim();

  return firstValue || null;
}

function normalizeIpAddress(
  value: string | null,
): string | null {
  const forwardedValue =
    getFirstHeaderValue(value);

  if (!forwardedValue) {
    return null;
  }

  let candidate =
    forwardedValue.trim();

  if (
    candidate.startsWith("[") &&
    candidate.includes("]")
  ) {
    candidate =
      candidate.slice(
        1,
        candidate.indexOf("]"),
      );
  }

  const ipv4WithPort =
    candidate.match(
      /^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/,
    );

  if (ipv4WithPort?.[1]) {
    candidate =
      ipv4WithPort[1];
  }

  const isIpv4 =
    /^(?:\d{1,3}\.){3}\d{1,3}$/.test(
      candidate,
    );

  if (isIpv4) {
    const octets = candidate
      .split(".")
      .map((valuePart) =>
        Number.parseInt(
          valuePart,
          10,
        ),
      );

    const isValidIpv4 =
      octets.length === 4 &&
      octets.every(
        (octet) =>
          Number.isInteger(octet) &&
          octet >= 0 &&
          octet <= 255,
      );

    return isValidIpv4
      ? candidate
      : null;
  }

  const looksLikeIpv6 =
    candidate.includes(":") &&
    /^[0-9a-fA-F:.]+$/.test(
      candidate,
    );

  return looksLikeIpv6
    ? candidate
    : null;
}

function getClientIpAddress(
  request: NextRequest,
): string | null {
  const possibleHeaders = [
    request.headers.get(
      "cf-connecting-ip",
    ),
    request.headers.get(
      "x-real-ip",
    ),
    request.headers.get(
      "x-forwarded-for",
    ),
    request.headers.get(
      "x-client-ip",
    ),
  ];

  for (const possibleValue of possibleHeaders) {
    const normalized =
      normalizeIpAddress(
        possibleValue,
      );

    if (normalized) {
      return normalized;
    }
  }

  return null;
}

function getClientCountryCode(
  request: NextRequest,
): string | null {
  const rawValue =
    request.headers.get(
      "cf-ipcountry",
    ) ??
    request.headers.get(
      "x-vercel-ip-country",
    ) ??
    request.headers.get(
      "x-country-code",
    );

  const normalized =
    rawValue
      ?.trim()
      .toUpperCase() ?? "";

  return /^[A-Z]{2}$/.test(
    normalized,
  )
    ? normalized
    : null;
}

function getClientCity(
  request: NextRequest,
): string | null {
  const rawValue =
    request.headers.get(
      "x-vercel-ip-city",
    ) ??
    request.headers.get(
      "cf-ipcity",
    );

  if (!rawValue) {
    return null;
  }

  try {
    return normalizeOptionalText(
      decodeURIComponent(rawValue),
      120,
    );
  } catch {
    return normalizeOptionalText(
      rawValue,
      120,
    );
  }
}

function detectPlatform(
  userAgent: string,
): string | null {
  const value =
    userAgent.toLowerCase();

  if (
    value.includes("iphone") ||
    value.includes("ipad") ||
    value.includes("ios")
  ) {
    return "iOS";
  }

  if (value.includes("android")) {
    return "Android";
  }

  if (value.includes("windows")) {
    return "Windows";
  }

  if (
    value.includes("macintosh") ||
    value.includes("mac os")
  ) {
    return "macOS";
  }

  if (value.includes("linux")) {
    return "Linux";
  }

  return null;
}

function detectBrowser(
  userAgent: string,
): string | null {
  const value =
    userAgent.toLowerCase();

  if (value.includes("edg/")) {
    return "Microsoft Edge";
  }

  if (
    value.includes("opr/") ||
    value.includes("opera")
  ) {
    return "Opera";
  }

  if (value.includes("firefox/")) {
    return "Firefox";
  }

  if (
    value.includes("chrome/") &&
    !value.includes("edg/")
  ) {
    return "Google Chrome";
  }

  if (
    value.includes("safari/") &&
    !value.includes("chrome/")
  ) {
    return "Safari";
  }

  return null;
}

function buildDeviceName({
  providedDeviceName,
  platform,
  browser,
}: {
  providedDeviceName: string | null;
  platform: string | null;
  browser: string | null;
}): string {
  if (providedDeviceName) {
    return providedDeviceName;
  }

  if (browser && platform) {
    return `${browser} on ${platform}`.slice(
      0,
      MAX_DEVICE_NAME_LENGTH,
    );
  }

  if (platform) {
    return `${platform} device`.slice(
      0,
      MAX_DEVICE_NAME_LENGTH,
    );
  }

  if (browser) {
    return `${browser} device`.slice(
      0,
      MAX_DEVICE_NAME_LENGTH,
    );
  }

  return "Unknown device";
}

function createFingerprintHash({
  providedFingerprint,
  userAgent,
}: {
  providedFingerprint?: string;
  userAgent: string | null;
}): string {
  const fingerprintSource =
    providedFingerprint?.trim() ||
    userAgent ||
    "unknown-device";

  return hashValue(
    fingerprintSource,
  );
}

function getClientContext(
  request: NextRequest,
  input: LoginInput,
): ClientContext {
  const ipAddress =
    getClientIpAddress(request);

  const userAgent =
    normalizeOptionalText(
      request.headers.get(
        "user-agent",
      ),
      MAX_USER_AGENT_LENGTH,
    );

  const platform =
    normalizeOptionalText(
      input.platform,
      MAX_PLATFORM_LENGTH,
    ) ??
    (userAgent
      ? detectPlatform(userAgent)
      : null);

  const browser =
    normalizeOptionalText(
      input.browser,
      MAX_BROWSER_LENGTH,
    ) ??
    (userAgent
      ? detectBrowser(userAgent)
      : null);

  const providedDeviceName =
    normalizeOptionalText(
      input.deviceName,
      MAX_DEVICE_NAME_LENGTH,
    );

  return {
    ipAddress,
    userAgent,

    countryCode:
      getClientCountryCode(
        request,
      ),

    city: getClientCity(request),

    fingerprintHash:
      createFingerprintHash({
        providedFingerprint:
          input.deviceFingerprint,
        userAgent,
      }),

    deviceName: buildDeviceName({
      providedDeviceName,
      platform,
      browser,
    }),

    platform,
    browser,
  };
}

/* =========================================================
 * LOGIN HISTORY
 * ======================================================= */

async function createLoginHistory({
  userId,
  deviceId,
  normalizedEmail,
  result,
  clientContext,
  failureReason,
  riskScore,
}: {
  userId?: string | null;
  deviceId?: string | null;
  normalizedEmail: string;
  result: LoginResult;
  clientContext: ClientContext;
  failureReason?: string | null;
  riskScore?: number | null;
}): Promise<void> {
  try {
    await prisma.loginHistory.create({
      data: {
        userId: userId ?? null,
        deviceId:
          deviceId ?? null,

        emailAttempted:
          normalizedEmail,

        result,

        ipAddress:
          clientContext.ipAddress,

        userAgent:
          clientContext.userAgent,

        countryCode:
          clientContext.countryCode,

        city:
          clientContext.city,

        riskScore:
          riskScore ?? null,

        failureReason:
          failureReason
            ? normalizeFailureReason(
                failureReason,
              )
            : null,
      },
    });
  } catch (error: unknown) {
    console.error(
      "[AUTH_LOGIN_HISTORY_ERROR]",
      error instanceof Error
        ? error.message
        : error,
    );
  }
}

/* =========================================================
 * RATE LIMIT
 * ======================================================= */

async function getRecentFailedLoginCount({
  normalizedEmail,
  ipAddress,
  since,
}: {
  normalizedEmail: string;
  ipAddress: string | null;
  since: Date;
}): Promise<number> {
  const identityFilters:
    Prisma.LoginHistoryWhereInput[] =
    [
      {
        emailAttempted:
          normalizedEmail,
      },
    ];

  if (ipAddress) {
    identityFilters.push({
      ipAddress,
    });
  }

  return prisma.loginHistory.count({
    where: {
      createdAt: {
        gte: since,
      },

      result: {
        in: [
          LoginResult.INVALID_CREDENTIALS,
          LoginResult.ACCOUNT_LOCKED,
        ],
      },

      OR: identityFilters,
    },
  });
}

function getRemainingWindowSeconds({
  now,
  windowStart,
  windowMinutes,
}: {
  now: Date;
  windowStart: Date;
  windowMinutes: number;
}): number {
  const windowEnd =
    addMinutes(
      windowStart,
      windowMinutes,
    );

  return Math.max(
    1,
    Math.ceil(
      (windowEnd.getTime() -
        now.getTime()) /
        1_000,
    ),
  );
}

/* =========================================================
 * ACCOUNT SECURITY
 * ======================================================= */

async function registerFailedLogin({
  userId,
  currentFailedAttempts,
  now,
}: {
  userId: string;
  currentFailedAttempts: number;
  now: Date;
}): Promise<{
  locked: boolean;
  lockedUntil: Date | null;
}> {
  const maximumAttempts =
    getMaximumLoginAttempts();

  const failedLoginAttempts =
    currentFailedAttempts + 1;

  const shouldLock =
    failedLoginAttempts >=
    maximumAttempts;

  const lockedUntil =
    shouldLock
      ? addMinutes(
          now,
          getAccountLockMinutes(),
        )
      : null;

  await prisma.user.update({
    where: {
      id: userId,
    },

    data: {
      failedLoginAttempts,

      ...(shouldLock
        ? {
            status:
              UserStatus.LOCKED,
            lockedUntil,
          }
        : {}),
    },
  });

  return {
    locked: shouldLock,
    lockedUntil,
  };
}

async function unlockAccountIfExpired({
  userId,
  status,
  lockedUntil,
  now,
}: {
  userId: string;
  status: UserStatus;
  lockedUntil: Date | null;
  now: Date;
}): Promise<UserStatus> {
  if (
    status !== UserStatus.LOCKED
  ) {
    return status;
  }

  if (
    !lockedUntil ||
    lockedUntil.getTime() >
      now.getTime()
  ) {
    return status;
  }

  await prisma.user.update({
    where: {
      id: userId,
    },

    data: {
      status:
        UserStatus.ACTIVE,
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });

  return UserStatus.ACTIVE;
}

function isCustomerLoginStatusAllowed(
  status: UserStatus,
): boolean {
  return (
    status === UserStatus.ACTIVE ||
    status ===
      UserStatus.PENDING_KYC
  );
}

function getRestrictedStatusResponse(
  status: UserStatus,
): {
  code: string;
  message: string;
  statusCode: number;
} {
  switch (status) {
    case UserStatus.SUSPENDED:
      return {
        code: "ACCOUNT_SUSPENDED",
        message:
          "This account is suspended. Please contact Novera Bank support.",
        statusCode: 403,
      };

    case UserStatus.CLOSED:
      return {
        code: "ACCOUNT_CLOSED",
        message:
          "This account has been closed.",
        statusCode: 403,
      };

    case UserStatus.DECEASED:
      return {
        code:
          "ACCOUNT_UNAVAILABLE",
        message:
          "This account is unavailable.",
        statusCode: 403,
      };

    case UserStatus.LOCKED:
      return {
        code: "ACCOUNT_LOCKED",
        message:
          "This account is temporarily locked.",
        statusCode: 423,
      };

    default:
      return {
        code:
          "ACCOUNT_ACCESS_RESTRICTED",
        message:
          "Access to this account is currently restricted.",
        statusCode: 403,
      };
  }
}

function getCustomerRedirect(
  status: UserStatus,
): string {
  if (
    status ===
    UserStatus.PENDING_KYC
  ) {
    return "/kyc";
  }

  return "/dashboard";
}

/* =========================================================
 * SESSION AND DEVICE
 * ======================================================= */

async function expireOldSessions({
  userId,
  now,
}: {
  userId: string;
  now: Date;
}): Promise<void> {
  try {
    await prisma.session.updateMany({
      where: {
        userId,
        status:
          SessionStatus.ACTIVE,
        expiresAt: {
          lte: now,
        },
      },

      data: {
        status:
          SessionStatus.EXPIRED,
        revokedAt: now,
        revokeReason:
          "Session expired automatically.",
      },
    });
  } catch (error: unknown) {
    console.error(
      "[AUTH_SESSION_CLEANUP_ERROR]",
      error instanceof Error
        ? error.message
        : error,
    );
  }
}

async function createAuthenticatedSession({
  userId,
  normalizedEmail,
  rememberMe,
  now,
  clientContext,
}: {
  userId: string;
  normalizedEmail: string;
  rememberMe: boolean;
  now: Date;
  clientContext: ClientContext;
}): Promise<AuthenticatedSessionResult> {
  const sessionDays =
    rememberMe
      ? getRememberSessionDays()
      : getStandardSessionDays();

  const expiresAt =
    addDays(now, sessionDays);

  const rawToken =
    generateSessionToken();

  const tokenHash =
    hashValue(rawToken);

  return prisma.$transaction(
    async (transaction) => {
      const existingDevice =
        await transaction.device.findUnique({
          where: {
            userId_fingerprintHash: {
              userId,
              fingerprintHash:
                clientContext.fingerprintHash,
            },
          },

          select: {
            id: true,
            status: true,
          },
        });

      if (
        existingDevice?.status ===
        DeviceStatus.BLOCKED
      ) {
        throw new LoginRouteError({
          code: "BLOCKED_DEVICE",
          message:
            "This device has been blocked. Please contact Novera Bank support.",
          statusCode: 403,
          loginResult:
            LoginResult.BLOCKED_DEVICE,
          userId,
          deviceId:
            existingDevice.id,
        });
      }

      const device =
        await transaction.device.upsert({
          where: {
            userId_fingerprintHash: {
              userId,
              fingerprintHash:
                clientContext.fingerprintHash,
            },
          },

          create: {
            userId,

            fingerprintHash:
              clientContext.fingerprintHash,

            name:
              clientContext.deviceName,

            platform:
              clientContext.platform,

            browser:
              clientContext.browser,

            status:
              DeviceStatus.UNTRUSTED,

            lastIpAddress:
              clientContext.ipAddress,

            firstSeenAt: now,
            lastSeenAt: now,
          },

          update: {
            name:
              clientContext.deviceName,

            platform:
              clientContext.platform,

            browser:
              clientContext.browser,

            lastIpAddress:
              clientContext.ipAddress,

            lastSeenAt: now,
          },

          select: {
            id: true,
            status: true,
          },
        });

      await transaction.session.create({
        data: {
          userId,
          tokenHash,

          status:
            SessionStatus.ACTIVE,

          deviceId: device.id,

          ipAddress:
            clientContext.ipAddress,

          userAgent:
            clientContext.userAgent,

          lastSeenAt: now,
          expiresAt,
        },
      });

      await transaction.user.update({
        where: {
          id: userId,
        },

        data: {
          failedLoginAttempts: 0,
          lockedUntil: null,
          lastLoginAt: now,
        },
      });

      await transaction.loginHistory.create({
        data: {
          userId,
          deviceId: device.id,

          emailAttempted:
            normalizedEmail,

          result:
            LoginResult.SUCCESS,

          ipAddress:
            clientContext.ipAddress,

          userAgent:
            clientContext.userAgent,

          countryCode:
            clientContext.countryCode,

          city:
            clientContext.city,

          riskScore:
            device.status ===
            DeviceStatus.TRUSTED
              ? 0
              : 10,

          failureReason: null,
        },
      });

      return {
        rawToken,
        expiresAt,
        deviceId: device.id,
      };
    },
    {
      isolationLevel:
        Prisma.TransactionIsolationLevel
          .ReadCommitted,
    },
  );
}

/* =========================================================
 * ROUTE
 * ======================================================= */

export async function POST(
  request: NextRequest,
): Promise<NextResponse> {
  const now = new Date();

  let normalizedEmail = "";
  let clientContext:
    | ClientContext
    | null = null;

  try {
    const rawBody =
      await readRequestBody(
        request,
      );

    const validationResult =
      loginSchema.safeParse(
        rawBody,
      );

    if (!validationResult.success) {
      return createJsonResponse(
        {
          success: false,
          code:
            "VALIDATION_ERROR",
          message:
            "Please correct the highlighted fields before continuing.",
          fieldErrors:
            formatValidationErrors(
              validationResult.error,
            ),
        },
        400,
      );
    }

    const input =
      validationResult.data;

    normalizedEmail =
      input.email;

    clientContext =
      getClientContext(
        request,
        input,
      );

    /* -----------------------------------------------------
     * RATE LIMIT
     * --------------------------------------------------- */

    const loginWindowMinutes =
      getLoginWindowMinutes();

    const loginWindowStart =
      addMinutes(
        now,
        -loginWindowMinutes,
      );

    const recentFailedLogins =
      await getRecentFailedLoginCount({
        normalizedEmail,
        ipAddress:
          clientContext.ipAddress,
        since:
          loginWindowStart,
      });

    const maximumAttempts =
      getMaximumLoginAttempts();

    if (
      recentFailedLogins >=
      maximumAttempts
    ) {
      const retryAfterSeconds =
        getRemainingWindowSeconds({
          now,
          windowStart:
            loginWindowStart,
          windowMinutes:
            loginWindowMinutes,
        });

      await createLoginHistory({
        normalizedEmail,
        result:
          LoginResult.RATE_LIMITED,
        clientContext,
        failureReason:
          "Login rate limit exceeded.",
        riskScore: 30,
      });

      return createJsonResponse(
        {
          success: false,
          code: "RATE_LIMITED",
          message:
            "Too many login attempts. Please wait before trying again.",
          retryAfterSeconds,
        },
        429,
        {
          "Retry-After":
            String(
              retryAfterSeconds,
            ),
        },
      );
    }

    /* -----------------------------------------------------
     * USER LOOKUP
     * --------------------------------------------------- */

    const user =
      await prisma.user.findUnique({
        where: {
          normalizedEmail,
        },

        select: {
          id: true,
          publicId: true,
          firstName: true,
          lastName: true,
          email: true,
          passwordHash: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          twoFactorEnabled: true,
          failedLoginAttempts: true,
          lockedUntil: true,
          deletedAt: true,
        },
      });

    const passwordMatches =
      await compare(
        input.password,
        user?.passwordHash ??
          DUMMY_PASSWORD_HASH,
      );

    /* -----------------------------------------------------
     * INVALID CREDENTIALS
     * --------------------------------------------------- */

    if (
      !user ||
      user.deletedAt ||
      !passwordMatches
    ) {
      if (
        user &&
        !user.deletedAt
      ) {
        const failedLogin =
          await registerFailedLogin({
            userId: user.id,

            currentFailedAttempts:
              user.failedLoginAttempts,

            now,
          });

        const loginResult =
          failedLogin.locked
            ? LoginResult.ACCOUNT_LOCKED
            : LoginResult.INVALID_CREDENTIALS;

        await createLoginHistory({
          userId: user.id,
          normalizedEmail,
          result: loginResult,
          clientContext,

          failureReason:
            failedLogin.locked
              ? "Account locked after repeated failed login attempts."
              : "Invalid email address or password.",

          riskScore:
            failedLogin.locked
              ? 50
              : 20,
        });

        if (failedLogin.locked) {
          const retryAfterSeconds =
            failedLogin.lockedUntil
              ? Math.max(
                  1,
                  Math.ceil(
                    (failedLogin.lockedUntil.getTime() -
                      now.getTime()) /
                      1_000,
                  ),
                )
              : getAccountLockMinutes() *
                60;

          return createJsonResponse(
            {
              success: false,
              code:
                "ACCOUNT_LOCKED",
              message:
                "This account is temporarily locked because of repeated failed login attempts.",
              retryAfterSeconds,
            },
            423,
            {
              "Retry-After":
                String(
                  retryAfterSeconds,
                ),
            },
          );
        }
      } else {
        await createLoginHistory({
          normalizedEmail,
          result:
            LoginResult.INVALID_CREDENTIALS,
          clientContext,
          failureReason:
            "Invalid email address or password.",
          riskScore: 20,
        });
      }

      return createJsonResponse(
        {
          success: false,
          code:
            "INVALID_CREDENTIALS",
          message:
            "Incorrect email address or password.",

          fieldErrors: {
            password: [
              "Incorrect email address or password.",
            ],
          },
        },
        401,
      );
    }

    /* -----------------------------------------------------
     * EXPIRED ACCOUNT LOCK
     * --------------------------------------------------- */

    const effectiveStatus =
      await unlockAccountIfExpired({
        userId: user.id,
        status: user.status,
        lockedUntil:
          user.lockedUntil,
        now,
      });

    /* -----------------------------------------------------
     * ACTIVE ACCOUNT LOCK
     * --------------------------------------------------- */

    if (
      effectiveStatus ===
      UserStatus.LOCKED
    ) {
      const retryAfterSeconds =
        user.lockedUntil
          ? Math.max(
              1,
              Math.ceil(
                (user.lockedUntil.getTime() -
                  now.getTime()) /
                  1_000,
              ),
            )
          : getAccountLockMinutes() *
            60;

      await createLoginHistory({
        userId: user.id,
        normalizedEmail,
        result:
          LoginResult.ACCOUNT_LOCKED,
        clientContext,
        failureReason:
          "Login attempted while the account was locked.",
        riskScore: 40,
      });

      return createJsonResponse(
        {
          success: false,
          code: "ACCOUNT_LOCKED",
          message:
            "This account is temporarily locked. Please try again later.",
          retryAfterSeconds,
        },
        423,
        {
          "Retry-After":
            String(
              retryAfterSeconds,
            ),
        },
      );
    }

    /*
     * TypeScript now knows that effectiveStatus can no longer be
     * UserStatus.LOCKED after this point.
     */

    /* -----------------------------------------------------
     * EMAIL VERIFICATION
     * --------------------------------------------------- */

    if (
      effectiveStatus ===
        UserStatus
          .PENDING_EMAIL_VERIFICATION ||
      !user.emailVerifiedAt
    ) {
      await createLoginHistory({
        userId: user.id,
        normalizedEmail,
        result:
          LoginResult.INVALID_CREDENTIALS,
        clientContext,
        failureReason:
          "Email verification required before login.",
        riskScore: 5,
      });

      const redirectTo =
        `/verify-email?email=${encodeURIComponent(
          user.email,
        )}`;

      return createJsonResponse(
        {
          success: false,
          code:
            "EMAIL_VERIFICATION_REQUIRED",
          message:
            "Please verify your email address before signing in.",
          requiresEmailVerification:
            true,
          email: user.email,
          redirectTo,
        },
        403,
      );
    }

    /* -----------------------------------------------------
     * CUSTOMER PORTAL ONLY
     * --------------------------------------------------- */

    if (
      user.role !==
      UserRole.CUSTOMER
    ) {
      await createLoginHistory({
        userId: user.id,
        normalizedEmail,
        result:
          LoginResult.INVALID_CREDENTIALS,
        clientContext,
        failureReason:
          "A staff account attempted to use the customer login portal.",
        riskScore: 10,
      });

      return createJsonResponse(
        {
          success: false,
          code:
            "INVALID_LOGIN_PORTAL",
          message:
            "Please use the authorized staff login portal.",
        },
        403,
      );
    }

    /* -----------------------------------------------------
     * ACCOUNT STATUS
     * --------------------------------------------------- */

    if (
      !isCustomerLoginStatusAllowed(
        effectiveStatus,
      )
    ) {
      const restrictedStatus =
        getRestrictedStatusResponse(
          effectiveStatus,
        );

      /*
       * LOCKED has already returned above.
       * Therefore no second comparison with UserStatus.LOCKED
       * is performed here. This fixes the TS2367 error.
       */
      await createLoginHistory({
        userId: user.id,
        normalizedEmail,
        result:
          LoginResult.INVALID_CREDENTIALS,
        clientContext,
        failureReason:
          restrictedStatus.message,
        riskScore: 40,
      });

      return createJsonResponse(
        {
          success: false,
          code:
            restrictedStatus.code,
          message:
            restrictedStatus.message,
        },
        restrictedStatus.statusCode,
      );
    }

    /* -----------------------------------------------------
     * TWO-FACTOR AUTHENTICATION
     * --------------------------------------------------- */

    if (user.twoFactorEnabled) {
      await createLoginHistory({
        userId: user.id,
        normalizedEmail,
        result:
          LoginResult.TWO_FACTOR_REQUIRED,
        clientContext,
        failureReason:
          "Two-factor authentication is required.",
        riskScore: 5,
      });

      const redirectTo =
        `/verify-two-factor?email=${encodeURIComponent(
          user.email,
        )}`;

      return createJsonResponse(
        {
          success: false,
          code:
            "TWO_FACTOR_REQUIRED",
          message:
            "Two-factor authentication is required to complete this login.",
          requiresTwoFactor: true,
          email: user.email,
          redirectTo,
        },
        409,
      );
    }

    /* -----------------------------------------------------
     * SESSION CREATION
     * --------------------------------------------------- */

    await expireOldSessions({
      userId: user.id,
      now,
    });

    const authenticatedSession =
      await createAuthenticatedSession({
        userId: user.id,
        normalizedEmail,
        rememberMe:
          input.rememberMe,
        now,
        clientContext,
      });

    const redirectTo =
      getCustomerRedirect(
        effectiveStatus,
      );

    const response =
      createJsonResponse(
        {
          success: true,
          message:
            "Login successful.",
          redirectTo,

          user: {
            id: user.id,
            publicId:
              user.publicId,
            firstName:
              user.firstName,
            lastName:
              user.lastName,
            email:
              user.email,
            role:
              user.role,
            status:
              effectiveStatus,
          },

          session: {
            expiresAt:
              authenticatedSession.expiresAt.toISOString(),
            rememberMe:
              input.rememberMe,
          },
        },
        200,
      );

    const maxAgeSeconds =
      Math.max(
        1,
        Math.floor(
          (authenticatedSession.expiresAt.getTime() -
            now.getTime()) /
            1_000,
        ),
      );

    response.cookies.set({
      name:
        getSessionCookieName(),

      value:
        authenticatedSession.rawToken,

      httpOnly: true,

      secure:
        process.env.NODE_ENV ===
        "production",

      sameSite: "lax",
      path: "/",

      expires:
        authenticatedSession.expiresAt,

      maxAge:
        maxAgeSeconds,

      priority: "high",
    });

    return response;
  } catch (error: unknown) {
    if (
      error instanceof
      LoginRouteError
    ) {
      if (
        normalizedEmail &&
        clientContext &&
        error.loginResult
      ) {
        await createLoginHistory({
          userId:
            error.userId,

          deviceId:
            error.deviceId,

          normalizedEmail,

          result:
            error.loginResult,

          clientContext,

          failureReason:
            error.message,

          riskScore: 40,
        });
      }

      return createJsonResponse(
        {
          success: false,
          code:
            error.code,
          message:
            error.message,
        },
        error.statusCode,
      );
    }

    console.error(
      "[AUTH_LOGIN_UNEXPECTED_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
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

    return createJsonResponse(
      {
        success: false,
        code:
          "INTERNAL_SERVER_ERROR",
        message:
          "The banking service is temporarily unavailable. Please try again shortly.",
      },
      500,
    );
  }
}