import {
  createHmac,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";

import {
  TRANSFER_QUOTE_TTL_SECONDS,
} from "@/lib/transfers/constants";
import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  formatMoney,
} from "@/lib/transfers/formatters";
import {
  getOwnedSourceAccount,
  getRecipientAccount,
} from "@/lib/transfers/account-queries";
import {
  assertDifferentAccounts,
  assertTransferAccountEligible,
} from "@/lib/transfers/permissions";
import type {
  TransferQuote,
  TransferQuotePayload,
} from "@/lib/transfers/types";

function getTransferQuoteSecret(): string {
  const value =
    process.env.TRANSFER_QUOTE_SECRET?.trim();

  if (!value) {
    console.error(
      "[TRANSFER_QUOTE_CONFIGURATION_ERROR] TRANSFER_QUOTE_SECRET is not configured.",
    );

    throw new TransferServiceError(
      "TRANSFER_QUOTE_NOT_CONFIGURED",
      "The transfer service is not configured correctly.",
      503,
    );
  }

  if (value.length < 32) {
    console.error(
      "[TRANSFER_QUOTE_CONFIGURATION_ERROR] TRANSFER_QUOTE_SECRET is too short.",
    );

    throw new TransferServiceError(
      "TRANSFER_QUOTE_SECRET_TOO_SHORT",
      "The transfer service is not configured correctly.",
      503,
    );
  }

  return value;
}

function encodePayload(
  value: TransferQuotePayload,
): string {
  return Buffer.from(
    JSON.stringify(value),
    "utf8",
  ).toString("base64url");
}

function signPayload(
  payload: string,
): string {
  return createHmac(
    "sha256",
    getTransferQuoteSecret(),
  )
    .update(payload)
    .digest("base64url");
}

function decodePayload(
  payloadPart: string,
): TransferQuotePayload {
  try {
    const decoded = Buffer.from(
      payloadPart,
      "base64url",
    ).toString("utf8");

    const payload = JSON.parse(
      decoded,
    ) as TransferQuotePayload;

    if (
      !payload ||
      typeof payload !== "object" ||
      typeof payload.quoteId !== "string" ||
      typeof payload.userId !== "string" ||
      typeof payload.sourceAccountId !== "string" ||
      typeof payload.recipientAccountId !== "string" ||
      typeof payload.amount !== "string" ||
      typeof payload.fee !== "string" ||
      typeof payload.totalDebit !== "string" ||
      typeof payload.currency !== "string" ||
      typeof payload.expiresAt !== "string"
    ) {
      throw new Error(
        "Invalid transfer quote payload.",
      );
    }

    return payload;
  } catch {
    throw new TransferServiceError(
      "INVALID_QUOTE",
      "The transfer quote is invalid.",
      422,
    );
  }
}

export function verifyTransferQuoteToken(
  token: string,
): TransferQuotePayload {
  const normalizedToken = token.trim();

  const [payloadPart, signaturePart, extraPart] =
    normalizedToken.split(".");

  if (
    !payloadPart ||
    !signaturePart ||
    extraPart
  ) {
    throw new TransferServiceError(
      "INVALID_QUOTE",
      "The transfer quote is invalid.",
      422,
    );
  }

  const expectedSignature =
    signPayload(payloadPart);

  const expected = Buffer.from(
    expectedSignature,
    "utf8",
  );

  const received = Buffer.from(
    signaturePart,
    "utf8",
  );

  if (
    expected.length !== received.length ||
    !timingSafeEqual(
      expected,
      received,
    )
  ) {
    throw new TransferServiceError(
      "INVALID_QUOTE",
      "The transfer quote is invalid.",
      422,
    );
  }

  const payload =
    decodePayload(payloadPart);

  const expirationTime =
    new Date(
      payload.expiresAt,
    ).getTime();

  if (
    !Number.isFinite(expirationTime)
  ) {
    throw new TransferServiceError(
      "INVALID_QUOTE",
      "The transfer quote is invalid.",
      422,
    );
  }

  if (
    expirationTime <= Date.now()
  ) {
    throw new TransferServiceError(
      "QUOTE_EXPIRED",
      "The transfer quote has expired. Request a new quote.",
      409,
    );
  }

  return payload;
}

export async function createTransferQuote(
  input: {
    userId: string;
    sourceAccountId: string;
    recipientAccountId: string;
    amount: string;
    currency: string;
  },
): Promise<TransferQuote> {
  /*
   * Validate the server configuration before performing
   * database operations.
   */
  getTransferQuoteSecret();

  const normalizedCurrency =
    input.currency
      .trim()
      .toUpperCase();

  const normalizedAmount =
    input.amount
      .trim()
      .replace(/\s+/g, "")
      .replace(",", ".");

  const [source, recipient] =
    await Promise.all([
      getOwnedSourceAccount(
        input.userId,
        input.sourceAccountId,
      ),

      getRecipientAccount(
        input.recipientAccountId,
      ),
    ]);

  assertTransferAccountEligible(
    source,
    "source",
  );

  assertTransferAccountEligible(
    recipient,
    "recipient",
  );

  assertDifferentAccounts(
    source.id,
    recipient.id,
  );

  if (
    source.userId !==
    input.userId
  ) {
    throw new TransferServiceError(
      "SOURCE_ACCOUNT_NOT_OWNED",
      "The selected source account does not belong to you.",
      403,
    );
  }

  if (
    source.currency !==
      normalizedCurrency ||
    recipient.currency !==
      normalizedCurrency
  ) {
    throw new TransferServiceError(
      "CURRENCY_MISMATCH",
      "Both Novera accounts must use the same currency.",
      422,
    );
  }

  const amount =
    Number(normalizedAmount);

  if (
    normalizedAmount.length === 0 ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    throw new TransferServiceError(
      "INVALID_AMOUNT",
      "Enter a valid transfer amount.",
      422,
    );
  }

  const availableBalance =
    Number(
      source.availableBalance,
    );

  if (
    !Number.isFinite(
      availableBalance,
    )
  ) {
    throw new TransferServiceError(
      "INVALID_ACCOUNT_BALANCE",
      "The source account balance could not be verified.",
      500,
    );
  }

  if (
    amount > availableBalance
  ) {
    throw new TransferServiceError(
      "INSUFFICIENT_BALANCE",
      "The amount exceeds your available balance.",
      422,
    );
  }

  const fee = 0;
  const totalDebit =
    amount + fee;

  const payload: TransferQuotePayload =
    {
      quoteId:
        randomUUID(),

      userId:
        input.userId,

      sourceAccountId:
        source.id,

      recipientAccountId:
        recipient.id,

      amount:
        amount.toFixed(2),

      fee:
        fee.toFixed(2),

      totalDebit:
        totalDebit.toFixed(2),

      currency:
        normalizedCurrency,

      expiresAt:
        new Date(
          Date.now() +
            TRANSFER_QUOTE_TTL_SECONDS *
              1000,
        ).toISOString(),
    };

  const payloadPart =
    encodePayload(payload);

  const signature =
    signPayload(payloadPart);

  const token =
    `${payloadPart}.${signature}`;

  return {
    ...payload,
    token,
    transferType:
      "INSTANT",
    processingTime:
      "INSTANT",
    formattedAmount:
      formatMoney(
        payload.amount,
        payload.currency,
      ),
    formattedFee:
      formatMoney(
        payload.fee,
        payload.currency,
      ),
    formattedTotalDebit:
      formatMoney(
        payload.totalDebit,
        payload.currency,
      ),
  };
}