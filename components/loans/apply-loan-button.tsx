"use client";

import {
  ArrowRight,
  PlusCircle,
} from "lucide-react";
import Link from "next/link";

type ApplyLoanButtonProps = {
  href?: string;
  label?: string;
  description?: string;
  disabled?: boolean;
};

export default function ApplyLoanButton({
  href = "/loans/apply",
  label = "Apply for a Loan",
  description =
    "Choose a loan type and start your application.",
  disabled = false,
}: ApplyLoanButtonProps) {
  if (disabled) {
    return (
      <button
        type="button"
        disabled
        className="flex min-h-16 w-full cursor-not-allowed items-center gap-3 rounded-[22px] bg-slate-200 px-4 text-left opacity-70"
      >
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-slate-400">
          <PlusCircle
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block font-black text-slate-600">
            {label}
          </span>

          <span className="mt-1 block text-xs leading-5 text-slate-500">
            {description}
          </span>
        </span>
      </button>
    );
  }

  return (
    <Link
      href={href}
      className="group flex min-h-16 w-full items-center gap-3 rounded-[22px] bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-left text-white shadow-lg shadow-violet-200 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
    >
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-inset ring-white/20">
        <PlusCircle
          className="size-5"
          aria-hidden="true"
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block font-black">
          {label}
        </span>

        <span className="mt-1 block text-xs leading-5 text-white/75">
          {description}
        </span>
      </span>

      <ArrowRight
        className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}
