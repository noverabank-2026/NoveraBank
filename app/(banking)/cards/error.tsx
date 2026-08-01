"use client";

import CardsErrorState from "@/components/cards/cards-error-state";

export default function CardsError({
  reset,
}: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-20">
      <CardsErrorState onRetry={reset} />
    </main>
  );
}
