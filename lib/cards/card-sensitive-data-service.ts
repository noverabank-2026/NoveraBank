import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

import {
  Prisma,
} from "@prisma/client";

import {
  prisma,
} from "@/lib/prisma";

const TEST_PROVIDER_NAME =
  "NOVERA_TEST";

const SENSITIVE_DETAILS_TTL_SECONDS =
  30;

/**
 * Card statuses that may reveal sensitive details
 * under normal production rules.
 */
const PRODUCTION_ALLOWED_CARD_STATUSES = [
  "ACTIVE",
  "FROZEN",
] as const;

/**
 * Additional statuses that may reveal simulated
 * card details only for NOVERA_TEST cards while
 * local test mode is explicitly enabled.
 */
const TEST_MODE_ALLOWED_CARD_STATUSES = [
  "REQUESTED",
  "PENDING",
  "PENDING_VERIFICATION",
  "APPROVED",
  "IN_PRODUCTION",
  "SHIPPED",
  "IN_TRANSIT",
  "ACTIVE",
  "FROZEN",
] as const;

const PENDING_CARD_STATUSES = [
  "REQUESTED",
  "PENDING",
  "PENDING_VERIFICATION",
  "APPROVED",
  "IN_PRODUCTION",
  "SHIPPED",
  "IN_TRANSIT",
] as const;

export type SensitiveCardDetails =
  Readonly<{
    fullNumber: string;
    cvv: string;
    expiryMonth: number;
    expiryYear: number;
    expiresAt: string;
  }>;

export type GetSensitiveCardDetailsInput =
  Readonly<{
    userId: string;
    cardId: string;
  }>;

export type CardSensitiveDataErrorCode =
  | "INVALID_CARD_IDENTIFIER"
  | "CARD_NOT_FOUND"
  | "CARD_DETAILS_NOT_READY"
  | "CARD_DETAILS_UNAVAILABLE"
  | "CARD_PROVIDER_NOT_SUPPORTED"
  | "SENSITIVE_DETAILS_DISABLED"
  | "SENSITIVE_DETAILS_CONFIGURATION_ERROR";

export class CardSensitiveDataError extends Error {
  readonly code:
    CardSensitiveDataErrorCode;

  readonly status:
    number;

  constructor(
    code: CardSensitiveDataErrorCode,
    message: string,
    status: number,
  ) {
    super(message);

    this.name =
      "CardSensitiveDataError";

    this.code =
      code;

    this.status =
      status;

    Object.setPrototypeOf(
      this,
      new.target.prototype,
    );
  }
}

function isUuid(
  value: string,
): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function getCardWhere(
  userId: string,
  cardIdentifier: string,
): Prisma.CardWhereInput {
  /*
   * Card.id uses an internal CUID while Card.publicId
   * uses PostgreSQL UUID.
   *
   * A CUID must never be sent to the UUID column,
   * otherwise Prisma throws P2023.
   */
  if (isUuid(cardIdentifier)) {
    return {
      userId,

      OR: [
        {
          id:
            cardIdentifier,
        },
        {
          publicId:
            cardIdentifier,
        },
      ],
    };
  }

  return {
    userId,

    id:
      cardIdentifier,
  };
}

function getSensitiveDataSecret(): string {
  const secret =
    process.env
      .CARD_SENSITIVE_DATA_SECRET
      ?.trim() ||
    process.env
      .CARD_ORDER_QUOTE_SECRET
      ?.trim() ||
    process.env
      .AUTH_SECRET
      ?.trim() ||
    process.env
      .NEXTAUTH_SECRET
      ?.trim();

  if (!secret) {
    throw new CardSensitiveDataError(
      "SENSITIVE_DETAILS_CONFIGURATION_ERROR",
      "The secure card details service is not configured.",
      503,
    );
  }

  if (secret.length < 32) {
    throw new CardSensitiveDataError(
      "SENSITIVE_DETAILS_CONFIGURATION_ERROR",
      "The secure card details service configuration is invalid.",
      503,
    );
  }

  return secret;
}

/**
 * Simulated sensitive details are allowed only:
 *
 * - outside production;
 * - when CARD_SENSITIVE_TEST_MODE is explicitly true.
 *
 * This prevents accidental test PAN generation on
 * the production deployment.
 */
function isTestSensitiveDataEnabled(): boolean {
  if (
    process.env.NODE_ENV ===
    "production"
  ) {
    return false;
  }

  return (
    process.env
      .CARD_SENSITIVE_TEST_MODE
      ?.trim()
      .toLowerCase() ===
      "true"
  );
}

function createDeterministicDigits(
  seed: string,
  length: number,
  purpose: string,
): string {
  if (length <= 0) {
    return "";
  }

  let digits = "";
  let counter = 0;

  while (digits.length < length) {
    const digest =
      createHmac(
        "sha256",
        getSensitiveDataSecret(),
      )
        .update(
          `${purpose}:${counter}:${seed}`,
        )
        .digest();

    for (const byte of digest) {
      digits += String(
        byte % 10,
      );

      if (
        digits.length >=
        length
      ) {
        break;
      }
    }

    counter += 1;
  }

  return digits.slice(
    0,
    length,
  );
}

function isLuhnValid(
  cardNumber: string,
): boolean {
  const normalized =
    cardNumber.replace(
      /\D/g,
      "",
    );

  if (
    normalized.length < 12
  ) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (
    let index =
      normalized.length - 1;
    index >= 0;
    index -= 1
  ) {
    let digit =
      Number(
        normalized[index],
      );

    if (
      !Number.isInteger(
        digit,
      )
    ) {
      return false;
    }

    if (shouldDouble) {
      digit *= 2;

      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;

    shouldDouble =
      !shouldDouble;
  }

  return sum % 10 === 0;
}

function normalizeLast4(
  value: string,
): string {
  return value
    .replace(/\D/g, "")
    .padStart(4, "0")
    .slice(-4);
}

function buildTestPan(
  input: Readonly<{
    cardId: string;
    network: string;
    last4: string;
    panToken: string;
  }>,
): string {
  /*
   * These prefixes are used only by the local
   * NOVERA_TEST provider.
   *
   * They are not real issued banking cards.
   */
  const bin =
    input.network ===
    "MASTERCARD"
      ? "555555"
      : "424242";

  const last4 =
    normalizeLast4(
      input.last4,
    );

  const generatedMiddle =
    createDeterministicDigits(
      `${input.cardId}:${input.panToken}`,
      6,
      "TEST_PAN",
    );

  /*
   * Preserve the exact last four digits stored in
   * Prisma while adjusting one middle digit until
   * the simulated number passes Luhn validation.
   */
  for (
    let candidateDigit = 0;
    candidateDigit <= 9;
    candidateDigit += 1
  ) {
    const middle =
      `${generatedMiddle.slice(
        0,
        -1,
      )}${candidateDigit}`;

    const candidate =
      `${bin}${middle}${last4}`;

    if (
      isLuhnValid(candidate)
    ) {
      return candidate;
    }
  }

  throw new CardSensitiveDataError(
    "CARD_DETAILS_UNAVAILABLE",
    "The test card number could not be generated securely.",
    500,
  );
}

function buildTestCvv(
  input: Readonly<{
    cardId: string;
    panToken: string;
  }>,
): string {
  const digits =
    createDeterministicDigits(
      `${input.cardId}:${input.panToken}`,
      3,
      "TEST_CVV",
    );

  if (digits === "000") {
    return "101";
  }

  return digits;
}

function includesStatus<
  TStatus extends string,
>(
  statuses: readonly TStatus[],
  status: string,
): status is TStatus {
  return (
    statuses as readonly string[]
  ).includes(status);
}

function validateCardStatus(
  input: Readonly<{
    status: string;
    provider: string | null;
    testModeEnabled: boolean;
  }>,
): void {
  /*
   * In local test mode, a simulated NOVERA_TEST card
   * can reveal generated test details even before
   * final activation.
   */
  if (
    input.testModeEnabled &&
    input.provider ===
      TEST_PROVIDER_NAME &&
    includesStatus(
      TEST_MODE_ALLOWED_CARD_STATUSES,
      input.status,
    )
  ) {
    return;
  }

  /*
   * Normal rules used when test mode is disabled.
   */
  if (
    includesStatus(
      PRODUCTION_ALLOWED_CARD_STATUSES,
      input.status,
    )
  ) {
    return;
  }

  if (
    includesStatus(
      PENDING_CARD_STATUSES,
      input.status,
    )
  ) {
    throw new CardSensitiveDataError(
      "CARD_DETAILS_NOT_READY",
      "Full card details will become available after the card has been produced and activated.",
      409,
    );
  }

  throw new CardSensitiveDataError(
    "CARD_DETAILS_UNAVAILABLE",
    "Sensitive details are unavailable for this card.",
    409,
  );
}

function createResponseExpiration(): string {
  return new Date(
    Date.now() +
      SENSITIVE_DETAILS_TTL_SECONDS *
        1_000,
  ).toISOString();
}

export async function getSensitiveCardDetails(
  input: GetSensitiveCardDetailsInput,
): Promise<SensitiveCardDetails> {
  const userId =
    input.userId.trim();

  const cardIdentifier =
    input.cardId.trim();

  if (
    !userId ||
    !cardIdentifier
  ) {
    throw new CardSensitiveDataError(
      "INVALID_CARD_IDENTIFIER",
      "A valid card identifier is required.",
      422,
    );
  }

  const card =
    await prisma.card.findFirst({
      where: getCardWhere(
        userId,
        cardIdentifier,
      ),

      select: {
        id: true,

        network: true,
        status: true,

        provider: true,

        last4: true,
        panToken: true,

        expiryMonth: true,
        expiryYear: true,
      },
    });

  if (!card) {
    throw new CardSensitiveDataError(
      "CARD_NOT_FOUND",
      "The requested card was not found.",
      404,
    );
  }

  if (
    card.provider !==
    TEST_PROVIDER_NAME
  ) {
    throw new CardSensitiveDataError(
      "CARD_PROVIDER_NOT_SUPPORTED",
      "Sensitive details must be retrieved directly from the card provider.",
      501,
    );
  }

  const testModeEnabled =
    isTestSensitiveDataEnabled();

  /*
   * NOVERA_TEST does not represent a real issuing
   * provider. Generated details must remain disabled
   * unless local test mode is explicitly enabled.
   */
  if (!testModeEnabled) {
    throw new CardSensitiveDataError(
      "SENSITIVE_DETAILS_DISABLED",
      "Sensitive test card details are disabled in this environment.",
      403,
    );
  }

  validateCardStatus({
    status:
      String(card.status),

    provider:
      card.provider,

    testModeEnabled,
  });

  if (!card.panToken) {
    throw new CardSensitiveDataError(
      "CARD_DETAILS_UNAVAILABLE",
      "The secure card token is unavailable.",
      409,
    );
  }

  if (
    !card.last4 ||
    !/^\d{4}$/.test(
      card.last4,
    )
  ) {
    throw new CardSensitiveDataError(
      "CARD_DETAILS_UNAVAILABLE",
      "The stored card information is incomplete.",
      409,
    );
  }

  if (
    card.expiryMonth < 1 ||
    card.expiryMonth > 12 ||
    card.expiryYear < 2000
  ) {
    throw new CardSensitiveDataError(
      "CARD_DETAILS_UNAVAILABLE",
      "The stored card expiry information is invalid.",
      409,
    );
  }

  const fullNumber =
    buildTestPan({
      cardId:
        card.id,

      network:
        String(
          card.network,
        ),

      last4:
        card.last4,

      panToken:
        card.panToken,
    });

  const cvv =
    buildTestCvv({
      cardId:
        card.id,

      panToken:
        card.panToken,
    });

  /*
   * Never log fullNumber, cvv or panToken.
   */
  return {
    fullNumber,
    cvv,

    expiryMonth:
      card.expiryMonth,

    expiryYear:
      card.expiryYear,

    expiresAt:
      createResponseExpiration(),
  };
}

/**
 * Constant-time string comparison helper.
 */
export function secureStringEquals(
  firstValue: string,
  secondValue: string,
): boolean {
  const firstBuffer =
    Buffer.from(
      firstValue,
      "utf8",
    );

  const secondBuffer =
    Buffer.from(
      secondValue,
      "utf8",
    );

  if (
    firstBuffer.length !==
    secondBuffer.length
  ) {
    return false;
  }

  return timingSafeEqual(
    firstBuffer,
    secondBuffer,
  );
}