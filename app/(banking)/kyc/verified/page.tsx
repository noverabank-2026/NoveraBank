"use client";

import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import Link from "next/link";

import KycLayout from "@/components/kyc/kyc-layout";
import KycProgress from "@/components/kyc/kyc-progress";

export default function VerifiedPage() {
  return (
    <KycLayout
      progress={<KycProgress currentStep="review" />}
      showBackButton={false}
      topBarTitle="Verification Complete"
      contentSize="medium"
    >
      <div className="text-center">
        <div className="relative mx-auto flex size-24 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-emerald-100/70 blur-xl" />

          <span className="relative flex size-20 items-center justify-center rounded-full bg-emerald-600 text-white shadow-[0_16px_36px_rgba(5,150,105,0.25)]">
            <CheckCircle2
              aria-hidden="true"
              className="size-10"
            />
          </span>
        </div>

        <h1 className="mt-6 text-[26px] font-extrabold tracking-[-0.04em] text-slate-950 sm:text-[30px]">
          Your identity is verified
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-[12px] leading-5 text-slate-500">
          Your Novera account has been activated successfully. You can now use
          the banking features available for your account.
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[18px] border border-slate-200 bg-white p-4 text-center">
          <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-violet-50 text-violet-700">
            <WalletCards aria-hidden="true" className="size-5" />
          </span>

          <p className="mt-3 text-[11px] font-extrabold text-slate-900">
            Transfers enabled
          </p>
        </div>

        <div className="rounded-[18px] border border-slate-200 bg-white p-4 text-center">
          <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-violet-50 text-violet-700">
            <CreditCard aria-hidden="true" className="size-5" />
          </span>

          <p className="mt-3 text-[11px] font-extrabold text-slate-900">
            Cards available
          </p>
        </div>

        <div className="rounded-[18px] border border-slate-200 bg-white p-4 text-center">
          <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <ShieldCheck aria-hidden="true" className="size-5" />
          </span>

          <p className="mt-3 text-[11px] font-extrabold text-slate-900">
            Account secured
          </p>
        </div>
      </div>

      <Link
        href="/dashboard"
        className="mt-8 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-[16px] bg-gradient-to-r from-violet-700 via-indigo-600 to-blue-600 px-5 text-[13px] font-bold text-white shadow-[0_12px_30px_rgba(79,70,229,0.22)] transition hover:-translate-y-0.5"
      >
        Go to dashboard
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </KycLayout>
  );
}
