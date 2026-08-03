"use client";

import {
  ArrowRight,
  CircleDollarSign,
} from "lucide-react";
import Link from "next/link";

type MakePaymentButtonProps = {
  loanId: string;
  disabled?: boolean;
  label?: string;
};

export default function MakePaymentButton({
  loanId,
  disabled = false,
  label = "Make a Payment",
}: MakePaymentButtonProps) {
  if (disabled) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex min-h-13 w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl bg-slate-200 px-5 text-sm font-black text-slate-500"
      >
        <CircleDollarSign className="size-5" aria-hidden="true" />
        {label}
      </button>
    );
  }

  return (
    <Link
      href={`/loans/payment?loanId=${encodeURIComponent(
        loanId,
      )}`}
      className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-black text-white shadow-lg shadow-violet-200 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
    >
      <CircleDollarSign className="size-5" aria-hidden="true" />
      {label}
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}
