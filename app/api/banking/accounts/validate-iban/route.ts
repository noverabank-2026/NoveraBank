import { AccountStatus } from "@prisma/client";
import { z } from "zod";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getAccountByIban,
} from "@/lib/banking/account-queries";
import {
  formatIban,
  isNoveraIban,
  normalizeIban,
  validateGermanIban,
} from "@/lib/banking/iban";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const validateIbanSchema = z
  .object({
    iban: z
      .string()
      .trim()
      .min(1, "IBAN is required.")
      .max(40, "IBAN is too long."),
  })
  .strict();

async function readJsonBody(
  request: Request,
): Promise<unknown> {
  try {
    return (await request.json()) as unknown;
  } catch {
    return null;
  }
}

/**
 * POST /api/banking/accounts/validate-iban
 *
 * Validates a Novera internal German IBAN and returns safe beneficiary data.
 */
export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const currentUser = await requireKycUser();
    const rawBody = await readJsonBody(request);

    if (rawBody === null) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_JSON",
          message: "The request body is not valid JSON.",
        },
        400,
      );
    }

    const parsed =
      validateIbanSchema.safeParse(rawBody);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: "Enter a valid IBAN.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const normalizedIban = normalizeIban(
      parsed.data.iban,
    );

    if (!validateGermanIban(normalizedIban)) {
      return createKycJsonResponse(
        {
          success: false,
          valid: false,
          code: "INVALID_IBAN",
          message:
            "The IBAN format or check digits are invalid.",
        },
        422,
      );
    }

    if (!isNoveraIban(normalizedIban)) {
      return createKycJsonResponse(
        {
          success: false,
          valid: false,
          code: "NOT_NOVERA_IBAN",
          message:
            "This IBAN does not belong to a Novera Bank account.",
        },
        422,
      );
    }

    const account = await getAccountByIban(
      prisma,
      normalizedIban,
    );

    if (!account) {
      return createKycJsonResponse(
        {
          success: false,
          valid: false,
          code: "ACCOUNT_NOT_FOUND",
          message:
            "No Novera Bank account matches this IBAN.",
        },
        404,
      );
    }

    if (
      account.status === AccountStatus.CLOSED ||
      account.status === AccountStatus.FROZEN ||
      account.status === AccountStatus.RESTRICTED
    ) {
      return createKycJsonResponse(
        {
          success: false,
          valid: false,
          code: "ACCOUNT_UNAVAILABLE",
          message:
            "This Novera Bank account cannot currently receive a transfer.",
        },
        409,
      );
    }

    const beneficiary = await prisma.user.findUnique({
      where: {
        id: account.userId,
      },
      select: {
        firstName: true,
        middleName: true,
        lastName: true,
      },
    });

    if (!beneficiary) {
      return createKycJsonResponse(
        {
          success: false,
          valid: false,
          code: "BENEFICIARY_NOT_FOUND",
          message:
            "The beneficiary linked to this account was not found.",
        },
        404,
      );
    }

    const fullName = [
      beneficiary.firstName,
      beneficiary.middleName,
      beneficiary.lastName,
    ]
      .filter(
        (value): value is string =>
          Boolean(value?.trim()),
      )
      .join(" ");

    return createKycJsonResponse({
      success: true,
      valid: true,
      account: {
        id: account.id,
        publicId: account.publicId,
        iban: formatIban(normalizedIban),
        normalizedIban,
        accountNumber: account.accountNumber,
        currency: account.currency,
        status: account.status,
        bankCode: account.bankCode,
        bic: account.bic,
      },
      beneficiary: {
        fullName,
        isCurrentCustomer:
          account.userId === currentUser.id,
      },
    });
  } catch (error) {
    console.error(
      "[BANKING_VALIDATE_IBAN_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
