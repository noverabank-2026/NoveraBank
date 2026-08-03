"use client";

import {
  ArrowLeft,
  CircleHelp,
} from "lucide-react";
import { useRouter } from "next/navigation";

type AddMoneyHeaderProps = {
  title?: string;
  subtitle?: string;
  onHelp?: () => void;
};

export default function AddMoneyHeader({
  title = "Add Money",
  subtitle = "Add funds to your Novera account securely.",
  onHelp,
}: AddMoneyHeaderProps) {
  const router = useRouter();

  return (
    <header className="flex items-start justify-between gap-4 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Go back"
        className="inline-flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        <ArrowLeft
          className="size-5"
          aria-hidden="true"
        />
      </button>

      <div className="min-w-0 flex-1 text-center">
        <h1 className="text-lg font-black text-slate-950">
          {title}
        </h1>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {subtitle}
        </p>
      </div>

      <button
        type="button"
        onClick={onHelp}
        aria-label="Open help"
        className="inline-flex size-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        <CircleHelp
          className="size-5"
          aria-hidden="true"
        />
      </button>
    </header>
  );
}
