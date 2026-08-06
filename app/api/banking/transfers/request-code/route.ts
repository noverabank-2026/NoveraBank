import {
  createTransferConfirmationCode,
  invalidateTransferConfirmationCode,
  TRANSFER_CONFIRMATION_CODE_TTL_SECONDS,
} from "@/lib/transfers/confirmation-code";
import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  formatMoney,
} from "@/lib/transfers/formatters";
import {
  getRecipientAccount,
} from "@/lib/transfers/account-queries";
import {
  verifyTransferQuoteToken,
} from "@/lib/transfers/quote-service";
import {
  sendTransferConfirmationCodeEmail,
} from "@/lib/mail/transfers";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RequestCodeBody = {
  quoteToken?: unknown;
};

function readQuoteToken(
  body: RequestCodeBody | null,
): string {
  const value = body?.quoteToken;

  if (
    typeof value !== "string" ||
    value.trim().length === 0
  ) {
    throw new TransferServiceError(
      "QUOTE_TOKEN_REQUIRED",
      "A valid transfer quote is required.",
      422,
    );
  }

  return value.trim();
}

function getRecipientName(account: {
  user: {
    firstName: string;
    middleName: string | null;
    lastName: string;
  };
}): string {
  return [
    account.user.firstName,
    account.user.middleName,
    account.user.lastName,
  ]
    .filter(
      (
        value,
      ): value is string =>
        typeof value === "string" &&
        value.trim().length > 0,
    )
    .join(" ");
}

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const body = (await request
      .json()
      .catch(() => null)) as
      | RequestCodeBody
      | null;

    const quoteToken =
      readQuoteToken(body);

    const quote =
      verifyTransferQuoteToken(
        quoteToken,
      );

    if (
      quote.userId !==
      authenticatedUser.id
    ) {
      throw new TransferServiceError(
        "QUOTE_OWNERSHIP_MISMATCH",
        "This transfer quote does not belong to the authenticated customer.",
        403,
      );
    }

    const [
      sender,
      recipientAccount,
    ] = await Promise.all([
      prisma.user.findUnique({
        where: {
          id: authenticatedUser.id,
        },
        select: {
          id: true,
          firstName: true,
          email: true,
          status: true,
          deletedAt: true,
        },
      }),

      getRecipientAccount(
        quote.recipientAccountId,
      ),
    ]);

    if (
      !sender ||
      sender.status !== "ACTIVE" ||
      sender.deletedAt
    ) {
      throw new TransferServiceError(
        "CUSTOMER_NOT_ELIGIBLE",
        "The customer account is not eligible to confirm this transfer.",
        403,
      );
    }

    if (
      !sender.email ||
      !sender.email.trim()
    ) {
      throw new TransferServiceError(
        "CUSTOMER_EMAIL_REQUIRED",
        "A verified email address is required to confirm this transfer.",
        422,
      );
    }

    if (!recipientAccount) {
      throw new TransferServiceError(
        "RECIPIENT_ACCOUNT_NOT_FOUND",
        "The recipient account could not be found.",
        404,
      );
    }

    if (
      recipientAccount.id !==
      quote.recipientAccountId
    ) {
      throw new TransferServiceError(
        "RECIPIENT_ACCOUNT_MISMATCH",
        "The recipient account does not match the transfer quote.",
        409,
      );
    }

    const confirmation =
      await createTransferConfirmationCode({
        userId:
          authenticatedUser.id,
        quoteId:
          quote.quoteId,
      });

    const recipientName =
      getRecipientName(
        recipientAccount,
      ) || "Novera customer";

    const mailResult =
      await sendTransferConfirmationCodeEmail({
        to:
          sender.email.trim(),
        firstName:
          sender.firstName?.trim() ||
          "Customer",
        code:
          confirmation.code,
        formattedAmount:
          formatMoney(
            quote.amount,
            quote.currency,
          ),
        recipientName,
        reference:
          quote.quoteId,
        expiresInMinutes:
          Math.ceil(
            confirmation.expiresInSeconds /
              60,
          ),
      });

    if (!mailResult.success) {
      await invalidateTransferConfirmationCode(
        authenticatedUser.id,
        quote.quoteId,
      ).catch((error) => {
        console.error(
          "[TRANSFER_CONFIRMATION_CODE_INVALIDATION_ERROR]",
          error,
        );
      });

      console.error(
        "[TRANSFER_CONFIRMATION_EMAIL_ERROR]",
        {
          userId:
            authenticatedUser.id,
          quoteId:
            quote.quoteId,
          error:
            mailResult.error,
        },
      );

      throw new TransferServiceError(
        "CONFIRMATION_EMAIL_FAILED",
        "The verification email could not be sent. Please try again shortly.",
        503,
      );
    }

    return createKycJsonResponse(
      {
        success: true,
        code:
          "TRANSFER_CONFIRMATION_CODE_SENT",
        message:
          "A verification code has been sent to your email address.",
        delivery: {
          channel: "EMAIL",
          destination:
            sender.email.replace(
              /(^.).*(@.*$)/,
              "$1***$2",
            ),
        },
        quote: {
          quoteId:
            quote.quoteId,
          expiresAt:
            confirmation.expiresAt.toISOString(),
          expiresInSeconds:
            confirmation.expiresInSeconds,
        },
      },
      200,
    );
  } catch (error) {
    if (
      error instanceof
      TransferServiceError
    ) {
      return createKycJsonResponse(
        {
          success: false,
          code: error.code,
          message: error.message,
        },
        error.status,
      );
    }

    console.error(
      "[TRANSFER_REQUEST_CODE_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(
      error,
    );
  }
}