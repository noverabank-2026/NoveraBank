"use client";

import {
  Headphones,
  Sparkles,
} from "lucide-react";

type SupportWelcomeBannerProps = {
  firstName: string;
};

export default function SupportWelcomeBanner({
  firstName,
}: SupportWelcomeBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-[24px] border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-blue-50 p-5 shadow-sm sm:p-6">
      <div className="pointer-events-none absolute -right-8 -top-8 size-36 rounded-full bg-violet-200/40 blur-2xl" />
      <div className="pointer-events-none absolute bottom-0 right-12 size-24 rounded-full bg-blue-200/40 blur-2xl" />

      <div className="relative flex items-center justify-between gap-5">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-violet-700 shadow-sm">
            <Sparkles
              className="size-3.5"
              aria-hidden="true"
            />
            Novera Support
          </div>

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-950">
            Hi {firstName} 👋
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
            We&apos;re here to help you with anything you need.
          </p>
        </div>

        <span className="inline-flex size-20 shrink-0 items-center justify-center rounded-[26px] bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
          <Headphones
            className="size-10"
            aria-hidden="true"
          />
        </span>
      </div>
    </section>
  );
}
