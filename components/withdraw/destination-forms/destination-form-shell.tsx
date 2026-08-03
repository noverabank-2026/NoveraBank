"use client";

import type { ReactNode } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";

type DestinationFormShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  onBack?: () => void;
  footer?: ReactNode;
};

export default function DestinationFormShell({
  title,
  description,
  children,
  onBack,
  footer,
}: DestinationFormShellProps) {
  return (
    <section className="w-full">
      <div className="flex items-start gap-3">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
          </button>
        ) : null}

        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-black tracking-tight text-slate-950">
            {title}
          </h1>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-5">{children}</div>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-violet-100 bg-violet-50 p-4">
        <ShieldCheck
          className="mt-0.5 size-5 shrink-0 text-violet-700"
          aria-hidden="true"
        />
        <p className="text-sm leading-6 text-violet-900">
          Your destination details are protected and used only to process
          withdrawals you authorize.
        </p>
      </div>

      {footer ? <div className="mt-6">{footer}</div> : null}
    </section>
  );
}
