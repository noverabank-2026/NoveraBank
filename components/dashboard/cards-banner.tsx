"use client";

import Link from "next/link";

import { DASHBOARD_ROUTES } from "@/lib/dashboard/constants";

export default function CardsBanner() {
  return (
    <section className="px-5 pt-6">
      <div className="relative overflow-hidden rounded-[26px] bg-slate-950 p-5 text-white shadow-xl">
        <div className="absolute -left-8 bottom-2 h-24 w-40 -rotate-12 rounded-2xl bg-gradient-to-br from-slate-800 to-black shadow-2xl">
          <div className="flex h-full flex-col justify-between p-3">
            <span className="text-[10px] font-bold tracking-[0.18em]">
              NOVERA
            </span>
            <span className="text-right text-sm font-black italic">
              VISA
            </span>
          </div>
        </div>

        <div className="absolute left-14 bottom-0 h-20 w-36 rotate-6 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 shadow-2xl">
          <div className="flex h-full flex-col justify-between p-3">
            <span className="text-[9px] font-bold tracking-[0.16em]">
              NOVERA
            </span>
            <span className="text-right text-xs font-black italic">
              VISA
            </span>
          </div>
        </div>

        <div className="relative ml-[45%] min-h-36">
          <h2 className="text-xl font-bold">
            Novera Visa Card
          </h2>

          <p className="mt-2 text-sm leading-6 text-white/70">
            Shop, pay and withdraw worldwide with your Novera card.
          </p>

          <Link
            href={DASHBOARD_ROUTES.cards}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border border-violet-400/40 px-4 text-sm font-semibold text-violet-300 transition hover:bg-violet-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            Manage Cards
          </Link>
        </div>
      </div>
    </section>
  );
}
