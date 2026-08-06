import type { Metadata } from "next";

import AnalyticsPageClient from "@/components/analytics/analytics-page-client";
import { getAnalytics } from "@/lib/analytics/service";
import { requireKycUser } from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Analytics | Novera Bank",
  description:
    "Review your Novera Bank balances, transactions, cards and active loans.",
};

export default async function AnalyticsPage() {
  const user = await requireKycUser();
  const analytics = await getAnalytics(user.id);

  return <AnalyticsPageClient data={analytics} />;
}
