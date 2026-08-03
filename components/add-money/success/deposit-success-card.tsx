import {
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";

import DepositReference from "@/components/add-money/success/deposit-reference";
import DepositStatusBadge from "@/components/add-money/success/deposit-status-badge";
import type {
  DepositDetails,
} from "@/types/deposit";

type DepositSuccessCardProps = {
  deposit: DepositDetails;
};

export default function DepositSuccessCard({
  deposit,
}: DepositSuccessCardProps) {
  return (
    <section className="rounded-[28px] border border-emerald-100 bg-white p-5 text-center shadow-xl shadow-emerald-100/60">
      <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <CheckCircle2
          className="size-8"
          aria-hidden="true"
        />
      </span>

      <h1 className="mt-5 text-2xl font-black text-slate-950">
        Deposit Submitted
      </h1>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Your payment proof was received. Your balance will be credited only after verification.
      </p>

      <div className="mt-4">
        <DepositStatusBadge
          status={
            deposit.lifecycleStatus
          }
        />
      </div>

      <div className="mt-5 text-left">
        <DepositReference
          reference={deposit.reference}
        />
      </div>

      <Link
        href="/dashboard"
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-black text-white"
      >
        Back to Dashboard
      </Link>
    </section>
  );
}
