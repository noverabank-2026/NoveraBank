"use client";

import { useRouter, useSearchParams } from "next/navigation";

import MobileWalletDestinationForm from "@/components/withdraw/destination-forms/mobile-wallet-destination-form";

export default function AddMobileWalletDestinationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-slate-50 px-4 pb-20 pt-5">
      <MobileWalletDestinationForm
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
