"use client";

import {
  ArrowLeft,
  Building2,
  CreditCard,
  Smartphone,
  WalletCards,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

const OPTIONS = [
  {
    type: "BANK_TRANSFER",
    title: "Bank account",
    description:
      "Withdraw to an external bank account using IBAN.",
    href: "/withdraw/destinations/add/bank",
    icon: Building2,
  },
  {
    type: "DEBIT_CARD",
    title: "Payment card",
    description:
      "Withdraw to an eligible tokenized debit or credit card.",
    href: "/withdraw/destinations/add/card",
    icon: CreditCard,
  },
  {
    type: "MOBILE_WALLET",
    title: "Mobile wallet",
    description:
      "Withdraw to a supported wallet provider.",
    href: "/withdraw/destinations/add/mobile-wallet",
    icon: Smartphone,
  },
  {
    type: "NOVERA_WALLET",
    title: "Novera Wallet",
    description:
      "Connect your internal Novera Wallet.",
    href: "/withdraw/destinations/add/novera-wallet",
    icon: WalletCards,
  },
] as const;

export default function AddWithdrawDestinationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedMethod =
    searchParams.get("methodType");

  const options = requestedMethod
    ? OPTIONS.filter(
        (option) =>
          option.type === requestedMethod,
      )
    : OPTIONS;

  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-slate-50 px-4 pb-20 pt-5">
      <header className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="inline-flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>

        <div>
          <h1 className="text-xl font-black text-slate-950">
            Add destination
          </h1>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Choose where you want to receive your withdrawal.
          </p>
        </div>
      </header>

      <div className="mt-7 space-y-3">
        {options.map((option) => {
          const Icon = option.icon;

          return (
            <button
              key={option.type}
              type="button"
              onClick={() =>
                router.push(option.href)
              }
              className="flex w-full items-center gap-4 rounded-3xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-violet-300 hover:bg-violet-50/40"
            >
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-700 text-white">
                <Icon className="size-6" aria-hidden="true" />
              </span>

              <span className="min-w-0">
                <span className="block font-bold text-slate-950">
                  {option.title}
                </span>
                <span className="mt-1 block text-sm leading-5 text-slate-500">
                  {option.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </main>
  );
}
