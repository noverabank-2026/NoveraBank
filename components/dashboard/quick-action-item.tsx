"use client";

import Link from "next/link";

import type { DashboardActionItem } from "@/lib/dashboard/constants";

type QuickActionItemProps = {
  item: DashboardActionItem;
};

export default function QuickActionItem({
  item,
}: QuickActionItemProps) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className="group flex min-w-0 flex-1 flex-col items-center gap-2 rounded-2xl px-1 py-2 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
    >
      <span
        className={`flex size-14 items-center justify-center rounded-full shadow-lg transition duration-200 group-hover:-translate-y-0.5 ${item.backgroundClassName}`}
      >
        <Icon
          className={`size-6 ${item.iconClassName}`}
          aria-hidden="true"
        />
      </span>

      <span className="text-[12px] font-semibold text-slate-100">
        {item.label}
      </span>
    </Link>
  );
}
