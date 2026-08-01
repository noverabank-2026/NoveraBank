import {
  getRecipientAccountByIban,
} from "@/lib/transfers/account-queries";
import {
  assertNoveraIban,
} from "@/lib/transfers/iban";
import {
  serializeResolvedIban,
} from "@/lib/transfers/serializers";
import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  resolveIbanSchema,
} from "@/lib/transfers/validation";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();

    const body = (await request
      .json()
      .catch(() => null)) as
      | {
          iban?: unknown;
        }
      | null;

    const parsedBody =
      resolveIbanSchema.safeParse(body);

    if (!parsedBody.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_IBAN_INPUT",
          message:
            "Enter a valid Novera IBAN.",
          fieldErrors:
            parsedBody.error.flatten()
              .fieldErrors,
        },
        422,
      );
    }

    const iban = assertNoveraIban(
      parsedBody.data.iban,
    );

    const account =
      await getRecipientAccountByIban(
        iban.normalized,
      );

    if (!account) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "NOVERA_IBAN_NOT_FOUND",
          message:
            "No eligible Novera account was found for this IBAN.",
        },
        404,
      );
    }

    if (account.userId === user.id) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "SELF_TRANSFER_NOT_ALLOWED",
          message:
            "Use Internal Transfer to move money between your own Novera accounts.",
        },
        422,
      );
    }

    return createKycJsonResponse({
      success: true,
      recipient:
        serializeResolvedIban(account),
    });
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
      "[TRANSFER_RESOLVE_IBAN_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
