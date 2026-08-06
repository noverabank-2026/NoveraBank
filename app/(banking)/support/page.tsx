import type {
  Metadata,
} from "next";

import SupportPageClient from "@/components/support/support-page-client";

export const metadata: Metadata = {
  title: "Support | Novera Bank",
  description:
    "Access Novera Bank customer support, support requests and secure assistance.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function SupportPage() {
  return <SupportPageClient />;
}
