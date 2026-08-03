import {
  WithdrawalMethodType,
} from "@prisma/client";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  createWithdrawalDestination,
} from "@/lib/withdraw/destinations/service";
import type {
  CardDestinationInput,
} from "@/lib/withdraw/destinations/types";
import {
  cardDestinationSchema,
} from "@/lib/withdraw/destinations/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

async function readJsonBody(
  request: Request,
): Promise<unknown> {
  try {
    return (await request.json()) as unknown;
  } catch {
    return null;
  }
}

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const body = await readJsonBody(request);

    if (body === null) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_JSON",
          message:
            "The request body is not valid JSON.",
        },
        400,
      );
    }

    const parsed =
      cardDestinationSchema.safeParse({
        ...(typeof body === "object" &&
        body !== null &&
        !Array.isArray(body)
          ? body
          : {}),
        type: "PAYMENT_CARD",
        methodType:
          WithdrawalMethodType.DEBIT_CARD,
      });

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Review the payment card details.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const input: CardDestinationInput = {
      type: "PAYMENT_CARD",
      methodType:
        WithdrawalMethodType.DEBIT_CARD,

      accountHolderName:
        parsed.data.accountHolderName,

      countryCode:
        parsed.data.countryCode,

      currency:
        parsed.data.currency,

      nickname:
        parsed.data.nickname ?? null,

      isDefault:
        parsed.data.isDefault,

      cardBrand:
        parsed.data.cardBrand,

      cardLast4:
        parsed.data.cardLast4,

      cardExpiryMonth:
        parsed.data.cardExpiryMonth,

      cardExpiryYear:
        parsed.data.cardExpiryYear,

      providerToken:
        parsed.data.providerToken,
    };

    const destination =
      await createWithdrawalDestination({
        userId:
          authenticatedUser.id,
        input,
      });

    return createKycJsonResponse(
      {
        success: true,
        message:
          "Payment card added successfully.",
        destination,
      },
      201,
    );
  } catch (error: unknown) {
    console.error(
      "[WITHDRAW_CARD_DESTINATION_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}