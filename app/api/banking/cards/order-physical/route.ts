import {
  Prisma,
} from "@prisma/client";

import {
  formatCardMoney,
} from "@/lib/cards/formatters";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  prisma,
} from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function normalizeFullName(
  input: Readonly<{
    firstName?: string | null;
    middleName?: string | null;
    lastName?: string | null;
  }>,
): string {
  return [
    input.firstName,
    input.middleName,
    input.lastName,
  ]
    .map((value) =>
      value?.trim() ?? "",
    )
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function applyNoStoreHeaders(
  response: Response,
): Response {
  response.headers.set(
    "Cache-Control",
    [
      "private",
      "no-store",
      "no-cache",
      "must-revalidate",
      "max-age=0",
    ].join(", "),
  );

  response.headers.set(
    "Pragma",
    "no-cache",
  );

  response.headers.set(
    "Expires",
    "0",
  );

  response.headers.set(
    "X-Content-Type-Options",
    "nosniff",
  );

  return response;
}

function createCardOrderJsonResponse(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return applyNoStoreHeaders(
    createKycJsonResponse(
      body,
      status,
    ),
  );
}

function handleCardOrderInitialDataError(
  error: unknown,
): Response {
  if (
    error instanceof
    Prisma.PrismaClientKnownRequestError
  ) {
    if (error.code === "P2023") {
      console.error(
        "[PHYSICAL_CARD_ORDER_INVALID_DATABASE_VALUE]",
        {
          code: error.code,
          message: error.message,
          meta: error.meta,
        },
      );

      return createCardOrderJsonResponse(
        {
          success: false,
          code:
            "CARD_ORDER_DATA_INVALID",
          message:
            "Some banking information could not be loaded. Please contact support.",
        },
        500,
      );
    }

    if (error.code === "P2025") {
      return createCardOrderJsonResponse(
        {
          success: false,
          code:
            "CARD_ORDER_DATA_NOT_FOUND",
          message:
            "The required banking information could not be found.",
        },
        404,
      );
    }
  }

  console.error(
    "[PHYSICAL_CARD_ORDER_INITIAL_DATA_ERROR]",
    error instanceof Error
      ? {
          name:
            error.name,

          message:
            error.message,

          stack:
            process.env.NODE_ENV ===
            "development"
              ? error.stack
              : undefined,
        }
      : error,
  );

  return applyNoStoreHeaders(
    handleKycRouteError(error),
  );
}

export async function GET(): Promise<Response> {
  try {
    const user =
      await requireKycUser();

    const userId =
      user.id.trim();

    if (!userId) {
      return createCardOrderJsonResponse(
        {
          success: false,
          code:
            "INVALID_USER_IDENTIFIER",
          message:
            "A valid customer identifier is required.",
        },
        401,
      );
    }

    const cardholderName =
      normalizeFullName({
        firstName:
          user.firstName,

        middleName:
          user.middleName,

        lastName:
          user.lastName,
      });

    /*
     * Important:
     *
     * We select only the columns required by this page.
     * This prevents Prisma from reading unrelated legacy
     * UUID columns that may contain invalid old values.
     */
    const [
      accounts,
      primaryAddress,
    ] = await Promise.all([
      prisma.account.findMany({
        where: {
          userId,
          status:
            "ACTIVE",
        },

        select: {
          id: true,
          displayName: true,
          iban: true,
          currency: true,
          availableBalance: true,
          status: true,
          createdAt: true,
        },

        orderBy: {
          createdAt:
            "asc",
        },
      }),

      prisma.address.findFirst({
        where: {
          userId,
        },

        select: {
          id: true,
          line1: true,
          line2: true,
          city: true,
          stateRegion: true,
          postalCode: true,
          countryCode: true,
          isPrimary: true,
          createdAt: true,
        },

        orderBy: [
          {
            isPrimary:
              "desc",
          },
          {
            createdAt:
              "asc",
          },
        ],
      }),
    ]);

    const serializedAccounts =
      accounts.map((account) => ({
        id:
          account.id,

        displayName:
          account.displayName?.trim() ||
          "Novera Account",

        iban:
          account.iban,

        currency:
          account.currency,

        formattedAvailableBalance:
          formatCardMoney(
            account.availableBalance.toString(),
            account.currency,
          ),

        eligible:
          account.status ===
          "ACTIVE",
      }));

    const initialValues =
      primaryAddress
        ? {
            addressLine1:
              primaryAddress.line1?.trim() ??
              "",

            addressLine2:
              primaryAddress.line2?.trim() ??
              "",

            city:
              primaryAddress.city?.trim() ??
              "",

            stateOrRegion:
              primaryAddress.stateRegion?.trim() ??
              "",

            postalCode:
              primaryAddress.postalCode?.trim() ??
              "",

            countryCode:
              primaryAddress.countryCode
                ?.trim()
                .toUpperCase() ??
              "",

            cardholderName,
          }
        : {
            addressLine1:
              "",

            addressLine2:
              "",

            city:
              "",

            stateOrRegion:
              "",

            postalCode:
              "",

            countryCode:
              "",

            cardholderName,
          };

    return createCardOrderJsonResponse(
      {
        success: true,

        accounts:
          serializedAccounts,

        initialValues,

        meta: {
          hasEligibleAccounts:
            serializedAccounts.length >
            0,

          hasSavedAddress:
            Boolean(
              primaryAddress,
            ),
        },
      },
      200,
    );
  } catch (error) {
    return handleCardOrderInitialDataError(
      error,
    );
  }
}