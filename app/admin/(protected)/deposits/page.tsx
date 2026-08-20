import type { Metadata } from "next";

import AdminDepositsPage from "@/components/admin/deposits/admin-deposits-page";

export const metadata: Metadata = {
  title: "Deposit Verification",
  description:
    "Review customer deposit requests, verify payment proofs and manage deposit decisions.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function DepositsPage() {
  return <AdminDepositsPage />;
}
