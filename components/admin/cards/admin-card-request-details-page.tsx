"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import type { AdminCardRequestDetail } from "@/lib/admin/cards/types";

import AdminCardRequestDetails from "./admin-card-request-details";

interface AdminCardRequestDetailsPageProps {
  initialRequest: AdminCardRequestDetail;
}

export default function AdminCardRequestDetailsPage({
  initialRequest,
}: AdminCardRequestDetailsPageProps) {
  const router = useRouter();

  const [cardRequest, setCardRequest] =
    useState<AdminCardRequestDetail>(
      initialRequest,
    );

  const handleBack = useCallback(() => {
    router.push("/admin/cards");
  }, [router]);

  const handleUpdated = useCallback(
    (
      updatedRequest: AdminCardRequestDetail,
    ) => {
      setCardRequest(updatedRequest);
      router.refresh();
    },
    [router],
  );

  return (
    <AdminCardRequestDetails
      request={cardRequest}
      onBack={handleBack}
      onUpdated={handleUpdated}
    />
  );
}