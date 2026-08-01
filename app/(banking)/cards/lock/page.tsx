"use client";

import { useSearchParams } from "next/navigation";
import CardLockControl from "@/components/cards/controls/card-lock-control";

export default function CardLockPage() {
  const cardId = useSearchParams().get("card") ?? "";
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <div className="mx-auto max-w-md">
        <h1 className="mb-6 text-3xl font-bold text-slate-950">Card Security</h1>
        <CardLockControl cardId={cardId} cardLast4="••••" initialStatus="ACTIVE" />
      </div>
    </main>
  );
}
