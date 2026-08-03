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
  BankDestinationInput,
} from "@/lib/withdraw/destinations/types";
import {
  bankDestinationSchema,
} from "@/lib/withdraw/destinations/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const body = await request
      .json()
      .catch(() => null);

    const parsed = bankDestinationSchema.safeParse({
      ...(typeof body === "object" && body
        ? body
        : {}),
      type: "BANK_ACCOUNT",
      methodType:
        WithdrawalMethodType.BANK_TRANSFER,
    });

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Review the bank account details.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const input: BankDestinationInput = {
      type: "BANK_ACCOUNT",
      methodType:
        WithdrawalMethodType.BANK_TRANSFER,
      nickname: parsed.data.nickname ?? null,
      accountHolderName:
        parsed.data.accountHolderName,
      countryCode: parsed.data.countryCode,
      currency: parsed.data.currency,
      isDefault: parsed.data.isDefault,
      bankName: parsed.data.bankName ?? null,
      iban: parsed.data.iban,
      bic: parsed.data.bic ?? null,
    };

    const destination =
      await createWithdrawalDestination({
        userId: authenticatedUser.id,
        input,
      });

    return createKycJsonResponse(
      {
        success: true,
        message:
          "Bank account added successfully.",
        destination,
      },
      201,
    );
  } catch (error: unknown) {
    console.error(
      "[WITHDRAW_BANK_DESTINATION_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}