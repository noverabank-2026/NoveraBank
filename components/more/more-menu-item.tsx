"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";

interface MoreMenuItemProps {
  title: string;
  href: string;
  icon: LucideIcon;
  danger?: boolean;
}

export default function MoreMenuItem({
  title,
  href,
  icon: Icon,
  danger = false,
}: MoreMenuItemProps) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50"
    >
      <div className="flex items-center gap-4">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
            danger
              ? "bg-red-50 text-red-600"
              : "bg-violet-50 text-violet-600"
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <span
          className={`text-sm font-semibold ${
            danger ? "text-red-600" : "text-slate-900"
          }`}
        >
          {title}
        </span>
      </div>

      <ChevronRight className="h-5 w-5 text-slate-400" />
    </Link>
  );
}
