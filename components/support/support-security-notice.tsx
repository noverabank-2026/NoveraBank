"use client";

import {
  ShieldCheck,
} from "lucide-react";

export default function SupportSecurityNotice() {
  return (
    <section className="rounded-[22px] border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-5">
      <div className="flex items-start gap-4">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-sm">
          <ShieldCheck
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div>
          <h2 className="text-sm font-bold text-slate-950">
            Your security is our priority
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-600">
            Novera Support will never ask for your password,
            PIN, verification codes or recovery phrase.
          </p>
        </div>
      </div>
    </section>
  );
}
