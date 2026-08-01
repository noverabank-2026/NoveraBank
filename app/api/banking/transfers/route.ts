import {
  prisma,
} from "@/lib/prisma";
import {
  formatMoney,
  formatTransferDate,
  mapTransferStatus,
} from "@/lib/transfers/formatters";
import {
  getTransferHistory,
} from "@/lib/transfers/transfer-queries";
import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  transferHistorySchema,
} from "@/lib/transfers/validation";
import type {
  TransferHistoryItemData,
} from "@/lib/transfers/types";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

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
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const url = new URL(request.url);

    const parsedQuery =
      transferHistorySchema.safeParse({
        page:
          url.searchParams.get("page") ??
          undefined,
        pageSize:
          url.searchParams.get(
            "pageSize",
          ) ?? undefined,
      });

    if (!parsedQuery.success) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "INVALID_TRANSFER_HISTORY_QUERY",
          message:
            "The transfer history request contains invalid parameters.",
          fieldErrors:
            parsedQuery.error.flatten()
              .fieldErrors,
        },
        422,
      );
    }

    const {
      page,
      pageSize,
    } = parsedQuery.data;

    const skip =
      (page - 1) * pageSize;

    const [records, totalItems] =
      await Promise.all([
        getTransferHistory(
          user.id,
          skip,
          pageSize,
        ),

        prisma.transfer.count({
          where: {
            OR: [
              {
                createdById: user.id,
              },
              {
                toAccount: {
                  is: {
                    userId: user.id,
                  },
                },
              },
            ],
          },
        }),
      ]);

    const transfers: TransferHistoryItemData[] =
      records.flatMap((record) => {
        if (
          !record.fromAccount ||
          !record.toAccount ||
          !record.transaction
        ) {
          return [];
        }

        const incoming =
          record.toAccount.userId ===
          user.id;

        const counterpartyUser =
          incoming
            ? record.fromAccount.user
            : record.toAccount.user;

        const formattedAmount = `${
          incoming ? "+" : "-"
        }${formatMoney(
          record.amount.toString(),
          record.currency,
        )}`;

        const transferItem: TransferHistoryItemData =
          {
            id: record.id,

            reference:
              record.transaction.reference,

            direction: incoming
              ? "INCOMING"
              : "OUTGOING",

            counterpartyName:
              getFullName(
                counterpartyUser,
              ),

            amount:
              record.amount.toString(),

            formattedAmount,

            currency:
              record.currency,

            status:
              mapTransferStatus(
                record.status,
              ),

            createdAt:
              record.createdAt.toISOString(),

            formattedDate:
              formatTransferDate(
                record.createdAt,
              ),
          };

        return [transferItem];
      });

    return createKycJsonResponse({
      success: true,

      transfers,

      pagination: {
        page,
        pageSize,
        totalItems,

        totalPages: Math.max(
          1,
          Math.ceil(
            totalItems / pageSize,
          ),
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
      "[TRANSFER_HISTORY_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}