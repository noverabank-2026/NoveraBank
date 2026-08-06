"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type {
  AdminCardRequestListResponse,
} from "@/lib/admin/cards/types";

import AdminCardRequestsFilters from "./admin-card-requests-filters";
import AdminCardRequestsHeader from "./admin-card-requests-header";
import AdminCardRequestsTable from "./admin-card-requests-table";

interface AdminCardRequestsPageProps {
  initialData: AdminCardRequestListResponse;
}

export default function AdminCardRequestsPage({
  initialData,
}: AdminCardRequestsPageProps) {
  const router = useRouter();

  const [search, setSearch] =
    useState("");
  const [status, setStatus] =
    useState("");
  const [
    deliveryStatus,
    setDeliveryStatus,
  ] = useState("");

  const filteredRequests = useMemo(
    () =>
      initialData.items.filter(
        (request) => {
          const haystack = [
            request.customer.fullName,
            request.customer.email,
            request.trackingNumber ?? "",
            request.carrier ?? "",
            request.deliveryAddress.city,
          ]
            .join(" ")
            .toLowerCase();

          const matchesSearch =
            haystack.includes(
              search.trim().toLowerCase(),
            );

          const matchesStatus =
            !status ||
            request.status === status;

          const matchesDelivery =
            !deliveryStatus ||
            request.deliveryStatus ===
              deliveryStatus;

          return (
            matchesSearch &&
            matchesStatus &&
            matchesDelivery
          );
        },
      ),
    [
      deliveryStatus,
      initialData.items,
      search,
      status,
    ],
  );

  return (
    <main className="min-h-full bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <AdminCardRequestsHeader
          total={initialData.summary.total}
          onRefresh={() => router.refresh()}
        />

        <AdminCardRequestsFilters
          search={search}
          status={status}
          deliveryStatus={deliveryStatus}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onDeliveryStatusChange={
            setDeliveryStatus
          }
        />

        <AdminCardRequestsTable
          requests={filteredRequests}
          onOpen={(requestId) =>
            router.push(
              `/admin/cards/${requestId}`,
            )
          }
        />
      </div>
    </main>
  );
}
