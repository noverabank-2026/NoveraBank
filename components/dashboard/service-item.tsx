"use client";

import Link from "next/link";

import type { DashboardActionItem } from "@/lib/dashboard/constants";

type ServiceItemProps = {
  item: DashboardActionItem;
};

export default function ServiceItem({
  item,
}: ServiceItemProps) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className="group flex flex-col items-center justify-center gap-3 rounded-2xl px-2 py-4 text-center transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
    >
      <span
        className={`flex size-12 items-center justify-center rounded-2xl ${item.backgroundClassName}`}
      >
        <Icon
          className={`size-5 ${item.iconClassName}`}
          aria-hidden="true"
        />
      </span>

      <span className="text-sm font-semibold text-slate-900">
        {item.label}
      </span>
    </Link>
  );
}
