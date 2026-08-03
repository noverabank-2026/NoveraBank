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
  listWithdrawalDestinations,
} from "@/lib/withdraw/destinations/service";
import type {
  CreateWithdrawalDestinationInput,
} from "@/lib/withdraw/destinations/types";
import {
  createWithdrawalDestinationSchema,
} from "@/lib/withdraw/destinations/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function parseWithdrawalMethodType(
  value: string | null,
): WithdrawalMethodType | undefined {
  if (!value) {
    return undefined;
  }

  const normalized = value.trim().toUpperCase();

  if (
    Object.values(WithdrawalMethodType).includes(
      normalized as WithdrawalMethodType,
    )
  ) {
    return normalized as WithdrawalMethodType;
  }

  return undefined;
}

function buildDestinationInput(
  data: ReturnType<
    typeof createWithdrawalDestinationSchema.parse
  >,
): CreateWithdrawalDestinationInput {
  switch (data.type) {
    case "BANK_ACCOUNT": {
      if (
        data.methodType !==
        WithdrawalMethodType.BANK_TRANSFER
      ) {
        throw new Error(
          "A bank account destination must use the BANK_TRANSFER method.",
        );
      }

      return {
        type: "BANK_ACCOUNT",
        methodType:
          WithdrawalMethodType.BANK_TRANSFER,
        nickname: data.nickname ?? null,
        accountHolderName:
          data.accountHolderName,
        countryCode: data.countryCode,
        currency: data.currency,
        isDefault: data.isDefault,
        bankName: data.bankName ?? null,
        iban: data.iban,
        bic: data.bic ?? null,
      };
    }

    case "PAYMENT_CARD": {
      if (
        data.methodType !==
        WithdrawalMethodType.DEBIT_CARD
      ) {
        throw new Error(
          "A payment card destination must use the DEBIT_CARD method.",
        );
      }

      return {
        type: "PAYMENT_CARD",
        methodType:
          WithdrawalMethodType.DEBIT_CARD,
        nickname: data.nickname ?? null,
        accountHolderName:
          data.accountHolderName,
        countryCode: data.countryCode,
        currency: data.currency,
        isDefault: data.isDefault,
        cardBrand: data.cardBrand,
        cardLast4: data.cardLast4,
        cardExpiryMonth:
          data.cardExpiryMonth,
        cardExpiryYear:
          data.cardExpiryYear,
        providerToken: data.providerToken,
      };
    }

    case "MOBILE_WALLET": {
      if (
        data.methodType !==
        WithdrawalMethodType.MOBILE_WALLET
      ) {
        throw new Error(
          "A mobile wallet destination must use the MOBILE_WALLET method.",
        );
      }

      return {
        type: "MOBILE_WALLET",
        methodType:
          WithdrawalMethodType.MOBILE_WALLET,
        nickname: data.nickname ?? null,
        accountHolderName:
          data.accountHolderName,
        countryCode: data.countryCode,
        currency: data.currency,
        isDefault: data.isDefault,
        walletProvider:
          data.walletProvider,
        walletIdentifier:
          data.walletIdentifier,
      };
    }

    case "NOVERA_WALLET": {
      if (
        data.methodType !==
        WithdrawalMethodType.NOVERA_WALLET
      ) {
        throw new Error(
          "A Novera Wallet destination must use the NOVERA_WALLET method.",
        );
      }

      return {
        type: "NOVERA_WALLET",
        methodType:
          WithdrawalMethodType.NOVERA_WALLET,
        nickname: data.nickname ?? null,
        accountHolderName:
          data.accountHolderName,
        countryCode: data.countryCode,
        currency: data.currency,
        isDefault: data.isDefault,
        walletIdentifier: data.walletId,
      };
    }
  }
}

export async function GET(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const url = new URL(request.url);
    const rawMethodType =
      url.searchParams.get("methodType");

    const methodType =
      parseWithdrawalMethodType(
        rawMethodType,
      );

    if (rawMethodType && !methodType) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_METHOD_TYPE",
          message:
            "The withdrawal method type is invalid.",
        },
        422,
      );
    }

    const destinations =
      await listWithdrawalDestinations({
        userId: authenticatedUser.id,
        methodType,
      });

    return createKycJsonResponse({
      success: true,
      destinations,
    });
  } catch (error: unknown) {
    console.error(
      "[WITHDRAW_DESTINATIONS_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const body = await request
      .json()
      .catch(() => null);

    const parsed =
      createWithdrawalDestinationSchema.safeParse(
        body,
      );

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Review the withdrawal destination details.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    let input: CreateWithdrawalDestinationInput;

    try {
      input = buildDestinationInput(
        parsed.data,
      );
    } catch (error: unknown) {
      return createKycJsonResponse(
        {
          success: false,
          code: "METHOD_TYPE_MISMATCH",
          message:
            error instanceof Error
              ? error.message
              : "The destination does not match the selected withdrawal method.",
        },
        422,
      );
    }

    const destination =
      await createWithdrawalDestination({
        userId: authenticatedUser.id,
        input,
      });

    return createKycJsonResponse(
      {
        success: true,
        message:
          "Withdrawal destination added successfully.",
        destination,
      },
      201,
    );
  } catch (error: unknown) {
    console.error(
      "[WITHDRAW_DESTINATIONS_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}