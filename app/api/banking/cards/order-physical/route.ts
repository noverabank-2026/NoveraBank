import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { formatCardMoney } from "@/lib/cards/formatters";
import { prisma } from "@/lib/prisma";

export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();

    const [accounts, primaryAddress] = await Promise.all([
      prisma.account.findMany({
        where: { userId: user.id, status: "ACTIVE" },
        orderBy: { createdAt: "asc" },
      }),
      prisma.address.findFirst({
        where: { userId: user.id },
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
      }),
    ]);

    return createKycJsonResponse({
      success: true,
      accounts: accounts.map((account) => ({
        id: account.id,
        displayName: account.displayName ?? "Novera Account",
        iban: account.iban,
        currency: account.currency,
        formattedAvailableBalance: formatCardMoney(
          account.availableBalance.toString(),
          account.currency,
        ),
        eligible: account.status === "ACTIVE",
      })),
      initialValues: primaryAddress
        ? {
            addressLine1: primaryAddress.line1,
            addressLine2: primaryAddress.line2 ?? "",
            city: primaryAddress.city,
            stateOrRegion: primaryAddress.stateRegion ?? "",
            postalCode: primaryAddress.postalCode,
            countryCode: primaryAddress.countryCode,
            cardholderName: [user.firstName, user.middleName, user.lastName].filter(Boolean).join(" "),
          }
        : {
            cardholderName: [user.firstName, user.middleName, user.lastName].filter(Boolean).join(" "),
          },
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
