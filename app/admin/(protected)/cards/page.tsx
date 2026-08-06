import type { Metadata } from "next";

import AdminCardRequestsPage from "@/components/admin/cards/admin-card-requests-page";
import {
  listAdminCardRequests,
} from "@/lib/admin/cards/service";
import {
  parseAdminCardRequestListInput,
} from "@/lib/admin/cards/validation";

export const metadata: Metadata = {
  title:
    "Physical Card Requests | Novera Admin",
  description:
    "Review and manage customer physical card requests.",
  robots: {
    index: false,
    follow: false,
  },
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminCardsPage() {
  const input =
    parseAdminCardRequestListInput({
      page: "1",
      pageSize: "20",
      search: undefined,
      status: undefined,
      deliveryStatus: undefined,
    });

  const initialData =
    await listAdminCardRequests(input);

  return (
    <main className="min-h-full w-full">
      <AdminCardRequestsPage
        initialData={initialData}
      />
    </main>
  );
}