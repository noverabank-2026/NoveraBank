import type { Metadata } from "next";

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
    "View your Novera Bank balance, IBAN, accounts and recent banking activity.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Customer dashboard page.
 *
 * The shared banking layout already renders the global header and navigation.
 * This page renders only the dashboard content to avoid duplicate navigation.
 */
export default async function DashboardPage() {
  const authenticatedUser = await requireKycUser();

  const dashboard = await getDashboardData({
    userId: authenticatedUser.id,
    ensurePrimaryAccount: true,
    transactionLimit: 5,
    accountLimit: 8,
    cardLimit: 3,
  });

  return <DashboardContent data={dashboard} />;
}
