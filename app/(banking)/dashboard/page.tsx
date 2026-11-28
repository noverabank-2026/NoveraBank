import type { Metadata } from "next";
import { UserStatus } from "@prisma/client";
import { redirect } from "next/navigation";

import DashboardContent from "@/components/dashboard/dashboard-content";
import {
  getDashboardData,
} from "@/lib/dashboard/service";
import {
  requireKycUser,
} from "@/lib/kyc/server";

export const metadata: Metadata = {
  title: "Dashboard | Novera Bank",
  description:
    "View your Novera Bank balance, IBAN, accounts, cards, recent transactions and loan activity.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Customer dashboard page.
 *
 * The shared banking layout already renders the global header
 * and navigation. The DashboardContent component renders:
 * balances, accounts, recent transactions, loan history
 * and the Novera Visa card section.
 */
export default async function DashboardPage() {
  const authenticatedUser =
    await requireKycUser();

  if (authenticatedUser.status !== UserStatus.ACTIVE) {
    redirect("/kyc");
  }

  const dashboard =
    await getDashboardData({
      userId: authenticatedUser.id,
      ensurePrimaryAccount: true,
      transactionLimit: 5,
      accountLimit: 8,
      cardLimit: 3,
    });

  return (
    <DashboardContent
      data={dashboard}
    />
  );
}
