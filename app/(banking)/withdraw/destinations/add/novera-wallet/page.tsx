"use client";

import { ArrowLeft, WalletCards } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import DestinationSubmitButton from "@/components/withdraw/destination-forms/destination-submit-button";
import SetDefaultCheckbox from "@/components/withdraw/destination-forms/set-default-checkbox";
import { useNoveraWalletDestination } from "@/hooks/withdraw/use-novera-wallet-destination";

export default function AddNoveraWalletDestinationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [walletIdentifier, setWalletIdentifier] =
    useState(
      searchParams.get("walletId") || "",
    );
  const [accountHolderName, setAccountHolderName] =
    useState(
      searchParams.get("accountHolderName") ||
        "",
    );
  const [countryCode, setCountryCode] =
    useState(
      searchParams.get("countryCode") || "DE",
    );
  const [currency, setCurrency] =
    useState(
      searchParams.get("currency") || "EUR",
    );
  const [isDefault, setIsDefault] =
    useState(true);

  const {
    addNoveraWalletDestination,
    loading,
    error,
  } = useNoveraWalletDestination();

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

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
      router.replace(
        `/withdraw/destinations?selected=${destination.id}`,
      );
    }
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-slate-50 px-4 pb-20 pt-5">
      <header className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="inline-flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>

        <div>
          <h1 className="text-xl font-black text-slate-950">
            Connect Novera Wallet
          </h1>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Select your internal wallet as a withdrawal destination.
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div className="rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-700 p-5 text-white shadow-xl shadow-violet-200">
          <WalletCards className="size-8" aria-hidden="true" />
          <p className="mt-4 text-sm text-white/70">
            Wallet identifier
          </p>
          <input
            type="text"
            value={walletIdentifier}
            onChange={(event) =>
              setWalletIdentifier(
                event.target.value,
              )
            }
            placeholder="Novera wallet ID"
            className="mt-2 min-h-12 w-full rounded-2xl border border-white/20 bg-white/10 px-4 text-white outline-none placeholder:text-white/50"
          />
        </div>

        <label className="block">
          <span className="text-sm font-bold text-slate-900">
            Account holder name
          </span>
          <input
            type="text"
            value={accountHolderName}
            onChange={(event) =>
              setAccountHolderName(
                event.target.value,
              )
            }
            className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-sm font-bold text-slate-900">
              Country
            </span>
            <input
              type="text"
              maxLength={2}
              value={countryCode}
              onChange={(event) =>
                setCountryCode(
                  event.target.value.toUpperCase(),
                )
              }
              className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 outline-none"
            />
          </label>

          <label className="block">
            <span className="text-sm font-bold text-slate-900">
              Currency
            </span>
            <input
              type="text"
              maxLength={3}
              value={currency}
              onChange={(event) =>
                setCurrency(
                  event.target.value.toUpperCase(),
                )
              }
              className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 outline-none"
            />
          </label>
        </div>

        <SetDefaultCheckbox
          checked={isDefault}
          onChange={setIsDefault}
          disabled={loading}
        />

        {error ? (
          <p role="alert" className="text-sm font-semibold text-red-600">
            {error}
          </p>
        ) : null}

        <DestinationSubmitButton
          label="Connect Novera Wallet"
          loading={loading}
          disabled={
            !walletIdentifier.trim() ||
            !accountHolderName.trim()
          }
        />
      </form>
    </main>
  );
}
