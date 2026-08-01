import {
  getTransferByIdForUser,
} from "@/lib/transfers/transfer-queries";
import {
  formatMoney,
  formatTransferDate,
  mapTransferStatus,
  maskAccountNumber,
} from "@/lib/transfers/formatters";
import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  transferIdSchema,
} from "@/lib/transfers/validation";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    transferId: string;
  }>;
};

function getFullName(user: {
  firstName: string;
  middleName: string | null;
  lastName: string;
}): string {
  return [
    user.firstName,
    user.middleName,
    user.lastName,
  ]
    .filter(Boolean)
    .join(" ");
}

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();

    const params = await context.params;

    const parsedTransferId =
      transferIdSchema.safeParse(
        params.transferId,
      );

    if (!parsedTransferId.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_TRANSFER_ID",
          message:
            "The transfer identifier is invalid.",
        },
        422,
      );
    }

    const transfer =
      await getTransferByIdForUser(
        user.id,
        parsedTransferId.data,
      );

    if (!transfer) {
      return createKycJsonResponse(
        {
          success: false,
          code: "TRANSFER_NOT_FOUND",
          message:
            "The requested transfer was not found.",
        },
        404,
      );
    }

    if (
      !transfer.transaction ||
      !transfer.fromAccount ||
      !transfer.toAccount
    ) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "TRANSFER_DATA_INCOMPLETE",
          message:
            "The transfer record is incomplete.",
        },
        409,
      );
    }

    const incoming =
      transfer.toAccount.userId ===
      user.id;

    const formattedAmount =
      formatMoney(
        transfer.amount.toString(),
        transfer.currency,
      );

    const formattedFee =
      formatMoney(
        transfer.feeAmount.toString(),
        transfer.currency,
      );

    return createKycJsonResponse({
      success: true,

      transfer: {
        id: transfer.id,

        publicId:
          transfer.transaction.publicId,

        reference:
          transfer.transaction.reference,

        status:
          mapTransferStatus(
            transfer.status,
          ),

        type: transfer.type,

        direction: incoming
          ? "INCOMING"
          : "OUTGOING",

        amount:
          transfer.amount.toString(),

        fee:
          transfer.feeAmount.toString(),

        currency:
          transfer.currency,

        formattedAmount,

        formattedFee,

        sender: {
          name: getFullName(
            transfer.fromAccount.user,
          ),

          account:
            maskAccountNumber(
              transfer.fromAccount
                .accountNumber,
            ),

          iban:
            transfer.fromAccount.iban,

          bic:
            transfer.fromAccount.bic,
        },

        recipient: {
          name: getFullName(
            transfer.toAccount.user,
          ),

          account:
            maskAccountNumber(
              transfer.toAccount
                .accountNumber,
            ),

          iban:
            transfer.toAccount.iban,

          bic:
            transfer.toAccount.bic,
        },

        createdAt:
          transfer.createdAt.toISOString(),

        completedAt:
          transfer.completedAt?.toISOString() ??
          null,

        formattedDate:
          formatTransferDate(
            transfer.completedAt ??
              transfer.createdAt,
          ),
      },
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
      "[TRANSFER_DETAILS_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}