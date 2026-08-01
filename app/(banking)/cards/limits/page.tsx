"use client";

import { useSearchParams } from "next/navigation";
import CardLimitsForm from "@/components/cards/controls/card-limits-form";

export default function CardLimitsPage() {
  const cardId = useSearchParams().get("card") ?? "";
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-3xl font-bold text-slate-950">Card Limits</h1>
        <CardLimitsForm
          cardId={cardId}
          initialLimits={{
            dailyPurchaseLimit: "1000",
            monthlyPurchaseLimit: "5000",
            dailyAtmLimit: "500",
            monthlyAtmLimit: "2000",
            singleTransactionLimit: "1000",
            currency: "EUR",
          }}
        />
      </div>
    </main>
  );
}
