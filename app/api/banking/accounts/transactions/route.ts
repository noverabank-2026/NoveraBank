import {
  getAccountsPageData,
} from "@/lib/accounts/service";
import {
  AccountsServiceError,
} from "@/lib/accounts/types";
import {
  accountsTransactionsQuerySchema,
} from "@/lib/accounts/validation";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const url = new URL(request.url);

    const parsedQuery =
      accountsTransactionsQuerySchema.safeParse({
        accountId:
          url.searchParams.get("accountId") ??
          undefined,
        page:
          url.searchParams.get("page") ??
          undefined,
        pageSize:
          url.searchParams.get("pageSize") ??
          undefined,
      });

    if (!parsedQuery.success) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "INVALID_ACCOUNT_TRANSACTIONS_QUERY",
          message:
            "The transactions request contains invalid parameters.",
          fieldErrors:
            parsedQuery.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const page = parsedQuery.data.page;
    const pageSize = parsedQuery.data.pageSize;

    /*
     * The current service returns the latest customer transactions.
     * Account-level filtering can be added once a dedicated transaction
     * query is introduced without changing this response contract.
     */
    const data = await getAccountsPageData({
      userId: user.id,
      transactionLimit: Math.min(
        page * pageSize,
        50,
      ),
      accountLimit: 100,
    });

    const filteredTransactions =
      parsedQuery.data.accountId
        ? data.transactions.filter(
            (transaction) =>
              transaction.accountPublicId ===
                parsedQuery.data.accountId ||
              transaction.accountId ===
                parsedQuery.data.accountId,
          )
        : data.transactions;

    const startIndex = (page - 1) * pageSize;
    const transactions =
      filteredTransactions.slice(
        startIndex,
        startIndex + pageSize,
      );

    return createKycJsonResponse({
      success: true,
      transactions,
      pagination: {
        page,
        pageSize,
        totalItems:
          filteredTransactions.length,
        totalPages: Math.max(
          1,
          Math.ceil(
            filteredTransactions.length /
              pageSize,
          ),
        ),
      },
    });
  } catch (error) {
    if (error instanceof AccountsServiceError) {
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
      "[ACCOUNT_TRANSACTIONS_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
