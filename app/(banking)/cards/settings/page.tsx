"use client";

import { useSearchParams } from "next/navigation";
import CardSettingsForm from "@/components/cards/controls/card-settings-form";

export default function CardSettingsPage() {
  const cardId = useSearchParams().get("card") ?? "";
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-3xl font-bold text-slate-950">Card Settings</h1>
        <CardSettingsForm
          cardId={cardId}
          initialSettings={{
            onlinePaymentsEnabled: true,
            physicalPaymentsEnabled: true,
            contactlessEnabled: true,
            atmWithdrawalsEnabled: true,
            internationalPaymentsEnabled: true,
            magneticStripeEnabled: false,
          }}
        />
      </div>
    </main>
  );
}
