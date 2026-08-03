import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

import {
  createWithdrawalDestinationSchema,
} from "@/lib/withdraw/destinations/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    await requireKycUser();

    const body = await request.json().catch(() => null);
    const parsed =
      createWithdrawalDestinationSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "The withdrawal destination details are invalid.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const {
      providerToken: _providerToken,
      iban: _iban,
      walletIdentifier: _walletIdentifier,
      ...safePreview
    } = parsed.data as typeof parsed.data & {
      providerToken?: string;
      iban?: string;
      walletIdentifier?: string;
    };

    return createKycJsonResponse({
      success: true,
      valid: true,
      message:
        "The withdrawal destination details are valid.",
      preview: safePreview,
    });
  } catch (error) {
    console.error(
      "[WITHDRAW_DESTINATION_VALIDATE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
