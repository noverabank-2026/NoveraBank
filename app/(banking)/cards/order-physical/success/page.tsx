"use client";

import { useSearchParams } from "next/navigation";

import PhysicalCardOrderSuccess from "@/components/cards/order/physical-card-order-success";

export default function CardOrderSuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order") ?? "";

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-16">
      <PhysicalCardOrderSuccess
        reference={orderId || "Pending"}
        cardName="Novera Physical Card"
        estimatedDelivery="Delivery estimate will appear after approval."
        trackingHref={`/cards/order-physical/track?order=${encodeURIComponent(orderId)}`}
      />
    </main>
  );
}
