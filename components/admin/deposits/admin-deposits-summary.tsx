"use client";

import {
  Ban,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  ShieldX,
} from "lucide-react";

type AdminDepositsSummaryProps = {
  summary: {
    total: number;
    awaitingReview: number;
    completed: number;
    failed: number;
    cancelled: number;
  };
};

const CARDS = [
  {
    key: "total",
    label: "Total deposits",
    icon: CircleDollarSign,
    className:
      "border-slate-200 bg-white text-slate-950",
  },
  {
    key: "awaitingReview",
    label: "Awaiting review",
    icon: Clock3,
    className:
      "border-amber-200 bg-amber-50 text-amber-800",
  },
  {
    key: "completed",
    label: "Completed",
    icon: CheckCircle2,
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  {
    key: "failed",
    label: "Not confirmed",
    icon: ShieldX,
    className:
      "border-rose-200 bg-rose-50 text-rose-800",
  },
  {
    key: "cancelled",
    label: "Cancelled",
    icon: Ban,
    className:
      "border-slate-200 bg-slate-100 text-slate-700",
  },
] as const;

export default function AdminDepositsSummary({
  summary,
}: AdminDepositsSummaryProps) {
  return (
    <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
      {CARDS.map((card) => {
        const Icon = card.icon;
        const value = summary[card.key];

        return (
          <article
            key={card.key}
            className={[
              "rounded-2xl border p-4 shadow-sm",
              card.className,
            ].join(" ")}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-[0.08em] opacity-70">
                {card.label}
              </span>

              <Icon aria-hidden="true" className="size-5 opacity-75" />
            </div>

            <p className="mt-4 text-2xl font-extrabold tracking-[-0.03em]">
              {value.toLocaleString("en")}
            </p>
          </article>
        );
      })}
    </section>
  );
}
