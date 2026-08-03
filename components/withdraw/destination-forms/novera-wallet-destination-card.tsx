"use client";

import { CheckCircle2, WalletCards } from "lucide-react";
import { useState } from "react";

import DestinationSubmitButton from "@/components/withdraw/destination-forms/destination-submit-button";
import { useNoveraWalletDestination } from "@/hooks/withdraw/use-novera-wallet-destination";
import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type NoveraWalletDestinationCardProps = {
  walletIdentifier: string;
  accountHolderName: string;
  countryCode: string;
  currency: string;
  onSuccess: (destination: WithdrawalDestinationView) => void;
};

export default function NoveraWalletDestinationCard({
  walletIdentifier,
  accountHolderName,
  countryCode,
  currency,
  onSuccess,
}: NoveraWalletDestinationCardProps) {
  const [isDefault, setIsDefault] = useState(true);

  const {
    addNoveraWalletDestination,
    loading,
    error,
  } = useNoveraWalletDestination();

  async function handleConnect(): Promise<void> {
    const destination =
      await addNoveraWalletDestination({
        walletIdentifier,
        accountHolderName,
        countryCode,
        currency,
        nickname: "Novera Wallet",
        isDefault,
      });

    if (destination) {
      onSuccess(destination);
    }
  }

  return (
    <section className="rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-600 to-indigo-700 p-5 text-white shadow-xl shadow-violet-200">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-white/15">
          <WalletCards className="size-6" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="font-black">Novera Wallet</h3>
          <p className="mt-1 truncate text-sm text-white/75">
            {walletIdentifier}
          </p>
          <p className="mt-1 text-xs text-white/60">
            {currency} wallet
          </p>
        </div>

        <CheckCircle2 className="size-5 text-emerald-300" aria-hidden="true" />
      </div>

      <label className="mt-5 flex items-start gap-3 rounded-2xl bg-white/10 p-3">
        <input
          type="checkbox"
          checked={isDefault}
          onChange={(event) => setIsDefault(event.target.checked)}
          className="mt-0.5 size-5 rounded border-white/40 text-violet-600"
        />
        <span className="text-sm font-semibold">
          Set as default withdrawal destination
        </span>
      </label>

      {error ? (
        <p className="mt-4 text-sm font-semibold text-red-200">
          {error}
        </p>
      ) : null}

      <div className="mt-5">
        <DestinationSubmitButton
          label="Connect Novera Wallet"
          loading={loading}
          disabled={!walletIdentifier}
        />
      </div>
    </section>
  );
}
