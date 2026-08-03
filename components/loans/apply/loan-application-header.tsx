"use client";

import {
  ChevronLeft,
  HelpCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";

type LoanApplicationHeaderProps = {
  title?: string;
  subtitle?: string;
  onHelp?: () => void;
};

export default function LoanApplicationHeader({
  title = "Apply for a Loan",
  subtitle = "Complete each step to submit your application.",
  onHelp,
}: LoanApplicationHeaderProps) {
  const router = useRouter();

  return (
    <header className="bg-white px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="mx-auto flex w-full max-w-md items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          <ChevronLeft
            className="size-5"
            aria-hidden="true"
          />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <h1 className="truncate text-lg font-black text-slate-950">
            {title}
          </h1>

          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
            {subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onHelp}
          aria-label="Open loan support"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          <HelpCircle
            className="size-5"
            aria-hidden="true"
          />
        </button>
      </div>
    </header>
  );
}
