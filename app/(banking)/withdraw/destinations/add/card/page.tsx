"use client";

import { useRouter, useSearchParams } from "next/navigation";

import CardDestinationForm from "@/components/withdraw/destination-forms/card-destination-form";

export default function AddCardDestinationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-slate-50 px-4 pb-20 pt-5">
      <CardDestinationForm
        defaultCountryCode={
          searchParams.get("countryCode") || "DE"
        }
        defaultCurrency={
          searchParams.get("currency") || "EUR"
        }
        onBack={() => router.back()}
        onSuccess={(destination) =>
          router.replace(
            `/withdraw/destinations?selected=${destination.id}`,
          )
        }
      />
    </main>
  );
}
