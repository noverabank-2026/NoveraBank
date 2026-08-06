"use client";

import {
  Headphones,
} from "lucide-react";

type SupportAgentCardProps = {
  name?: string;
  online?: boolean;
  responseText?: string;
};

export default function SupportAgentCard({
  name = "Novera Support",
  online = false,
  responseText = "We typically reply as soon as possible.",
}: SupportAgentCardProps) {
  return (
    <section className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-4">
        <span className="relative inline-flex size-14 shrink-0 items-center justify-center rounded-[20px] bg-violet-100 text-violet-700">
          <Headphones className="size-7" aria-hidden="true" />
          <span
            className={[
              "absolute -right-0.5 -top-0.5 size-3.5 rounded-full border-2 border-white",
              online ? "bg-emerald-500" : "bg-slate-400",
            ].join(" ")}
          />
        </span>

        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-slate-950">
            {name}
          </h2>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            <span
              className={[
                "size-2 rounded-full",
                online ? "bg-emerald-500" : "bg-slate-400",
              ].join(" ")}
            />
            {online ? "Online" : "Offline"}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {responseText}
          </p>
        </div>
      </div>
    </section>
  );
}
