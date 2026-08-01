import { z } from "zod";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getOrCreatePrimaryNoveraAccount,
} from "@/lib/banking/account-provisioning";
import {
  NOVERA_DEFAULT_CURRENCY,
} from "@/lib/banking/constants";
import {
  AccountProvisioningError,
} from "@/lib/banking/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const provisionAccountSchema = z
  .object({
    currency: z
      .string()
      .trim()
      .length(
        3,
        "Currency must contain exactly three letters.",
      )
      .transform((value) => value.toUpperCase())
      .optional(),

    displayName: z
      .string()
      .trim()
      .min(
        2,
        "The account display name is too short.",
      )
      .max(
        120,
        "The account display name must not exceed 120 characters.",
      )
      .optional()
      .nullable(),
  })
  .strict();

async function readJsonBody(
  request: Request,
): Promise<unknown> {
  const contentType =
    request.headers.get("content-type") ?? "";

  if (
    !contentType
      .toLowerCase()
      .includes("application/json")
  ) {
    return {};
  }

  const rawBody = await request.text();

  if (!rawBody.trim()) {
    return {};
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    return null;
  }
}

/**
 * POST /api/banking/accounts/provision
 *
 * Creates the authenticated customer's primary Novera account and IBAN.
 * The operation is idempotent: an existing primary account is returned
 * instead of creating a duplicate.
 */
export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();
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
      provisionAccountSchema.safeParse(rawBody);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "The account provisioning information is invalid.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const result =
      await getOrCreatePrimaryNoveraAccount({
        userId: user.id,
        currency:
          parsed.data.currency ??
          NOVERA_DEFAULT_CURRENCY,
        displayName:
          parsed.data.displayName ?? null,

        // Novera is currently a controlled test project.
        // Set this to true later if account creation must wait
        // until compliance approves the customer's KYC case.
        requireVerifiedKyc: false,
      });

    return createKycJsonResponse(
      {
        success: true,
        created: result.created,
        message: result.created
          ? "Your Novera account and IBAN were created successfully."
          : "Your existing Novera account was returned successfully.",
        account: result.account,
      },
      result.created ? 201 : 200,
    );
  } catch (error) {
    if (error instanceof AccountProvisioningError) {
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
      "[BANKING_ACCOUNT_PROVISION_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
