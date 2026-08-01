"use client";

import { useSearchParams } from "next/navigation";

import PhysicalCardTracking from "@/components/cards/order/physical-card-tracking";
import { useCardOrderTracking } from "@/hooks/cards/use-card-order-tracking";

const ORDER = ["PENDING", "APPROVED", "IN_PRODUCTION", "SHIPPED", "DELIVERED"] as const;

export default function CardOrderTrackingPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order") ?? "";
  const { tracking, isLoading, error } = useCardOrderTracking({ orderId });

  if (isLoading || !tracking) {
    return <main className="min-h-screen bg-slate-50 p-5">{error ?? "Loading tracking..."}</main>;
  }

  const currentIndex = Math.max(ORDER.indexOf(tracking.status as (typeof ORDER)[number]), 0);

  return (
    <main className="min-h-screen bg-slate-50 px-5 pb-28 pt-8">
      <div className="mx-auto max-w-2xl">
        <PhysicalCardTracking
          reference={tracking.reference}
          status={tracking.status}
          carrier={tracking.carrierName}
          trackingNumber={tracking.trackingNumber}
          estimatedDelivery={tracking.estimatedDelivery}
          steps={ORDER.map((status, index) => ({
            id: status,
            title: status.replaceAll("_", " "),
            description: `Card order status: ${status.replaceAll("_", " ").toLowerCase()}.`,
            completed: index < currentIndex,
            active: index === currentIndex,
          }))}
        />
      </div>
    </main>
  );
}
