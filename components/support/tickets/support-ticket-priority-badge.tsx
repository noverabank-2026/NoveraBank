"use client";

import {
  AlertTriangle,
  ArrowDown,
  Circle,
  Flame,
} from "lucide-react";

import type {
  SupportTicketPriority,
} from "@/lib/support/types";
import {
  formatSupportPriority,
} from "@/lib/support/formatters";

type SupportTicketPriorityBadgeProps = {
  priority: SupportTicketPriority;
};

const priorityStyles: Record<
  SupportTicketPriority,
  {
    className: string;
    icon: typeof Circle;
  }
> = {
  LOW: {
    className:
      "border-slate-200 bg-slate-50 text-slate-600",
    icon: ArrowDown,
  },
  NORMAL: {
    className:
      "border-blue-200 bg-blue-50 text-blue-700",
    icon: Circle,
  },
  HIGH: {
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
    icon: AlertTriangle,
  },
  URGENT: {
    className:
      "border-rose-200 bg-rose-50 text-rose-700",
    icon: Flame,
  },
};

export default function SupportTicketPriorityBadge({
  priority,
}: SupportTicketPriorityBadgeProps) {
  const config = priorityStyles[priority];
  const Icon = config.icon;

  return (
    <span
      className={[
        "inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold",
        config.className,
      ].join(" ")}
    >
      <Icon
        className="size-3.5"
        aria-hidden="true"
      />
      {formatSupportPriority(priority)}
    </span>
  );
}
