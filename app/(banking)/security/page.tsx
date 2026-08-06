import type { Metadata } from "next";

import SecurityPageClient from "@/components/security/security-page-client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Security | Novera Bank",
  description: "Manage your Novera Bank account security settings.",
};

export default function SecurityPage() {
  return <SecurityPageClient />;
}
