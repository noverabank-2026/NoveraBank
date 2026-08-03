import {
  WithdrawalMethodType,
} from "@prisma/client";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getDefaultDestination,
} from "@/lib/withdraw/destinations/queries";
import {
  serializeWithdrawalDestination,
} from "@/lib/withdraw/destinations/serializers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function parseWithdrawalMethodType(
  value: string | null,
): WithdrawalMethodType | undefined {
  if (!value) {
    return undefined;
  }

  const normalizedValue =
    value.trim().toUpperCase();

  const supportedMethodTypes =
    Object.values(
      WithdrawalMethodType,
    ) as WithdrawalMethodType[];

  if (
    !supportedMethodTypes.includes(
      normalizedValue as WithdrawalMethodType,
    )
  ) {
    return undefined;
  }

  return normalizedValue as WithdrawalMethodType;
}

export async function GET(
  request: Request,
): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const url = new URL(request.url);

    const rawMethodType =
      url.searchParams.get(
        "methodType",
      );

    const methodType =
      parseWithdrawalMethodType(
        rawMethodType,
      );

    if (
      rawMethodType &&
      !methodType
    ) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_METHOD_TYPE",
          message:
            "The withdrawal method type is invalid.",
          supportedMethodTypes:
            Object.values(
              WithdrawalMethodType,
            ),
        },
        422,
      );
    }

    const destination =
      await getDefaultDestination({
        userId:
          authenticatedUser.id,
        methodType,
      });

    return createKycJsonResponse({
      success: true,
      destination: destination
        ? serializeWithdrawalDestination(
            destination,
          )
        : null,
    });
  } catch (error: unknown) {
    console.error(
      "[WITHDRAW_DEFAULT_DESTINATION_GET_ERROR]",
      error,
    );

    return handleKycRouteError(
      error,
    );
  }
}