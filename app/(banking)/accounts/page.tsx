import type { Metadata } from "next";

import AccountsContent from "@/components/accounts/accounts-content";
import {
  getAccountsPageData,
} from "@/lib/accounts/service";
import type {
  AccountsPeriod,
} from "@/lib/accounts/types";
import {
  accountsPeriodSchema,
} from "@/lib/accounts/validation";
import {
  requireKycUser,
} from "@/lib/kyc/server";

export const metadata: Metadata = {
  title: "Accounts | Novera Bank",
  description:
    "Manage your Novera Bank accounts, balances and recent account activity.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type AccountsPageProps = Readonly<{
  searchParams: Promise<{
    period?: string | string[];
    currency?: string | string[];
  }>;
}>;

function getSingleValue(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AccountsPage({
  searchParams,
}: AccountsPageProps) {
  const user = await requireKycUser();
  const resolvedSearchParams = await searchParams;

  const parsedPeriod = accountsPeriodSchema.safeParse(
    getSingleValue(resolvedSearchParams.period),
  );

  const period: AccountsPeriod = parsedPeriod.success
    ? parsedPeriod.data
    : "THIS_MONTH";

  const currency = (
    getSingleValue(resolvedSearchParams.currency) ?? "EUR"
  ).toUpperCase();

  const data = await getAccountsPageData({
    userId: user.id,
    period,
    currency,
    transactionLimit: 6,
    accountLimit: 50,
  });

  return <AccountsContent data={data} />;
}
