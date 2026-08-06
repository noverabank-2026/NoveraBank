"use client";

import {
  CheckCircle2,
  CircleDot,
  Clock3,
  MessageCircleMore,
  XCircle,
} from "lucide-react";

import type {
  SupportTicketStatus,
} from "@/lib/support/types";
import {
  formatSupportStatus,
} from "@/lib/support/formatters";

type SupportTicketStatusBadgeProps = {
  status: SupportTicketStatus;
};

const statusStyles: Record<
  SupportTicketStatus,
  {
    className: string;
    icon: typeof CircleDot;
  }
> = {
  OPEN: {
    className:
      "border-blue-200 bg-blue-50 text-blue-700",
    icon: CircleDot,
  },
  IN_PROGRESS: {
    className:
      "border-violet-200 bg-violet-50 text-violet-700",
    icon: Clock3,
  },
  WAITING_FOR_REPLY: {
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
    icon: MessageCircleMore,
  },
  WAITING_FOR_CUSTOMER: {
    className:
      "border-orange-200 bg-orange-50 text-orange-700",
    icon: Clock3,
  },
  RESOLVED: {
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  CLOSED: {
    className:
      "border-slate-200 bg-slate-100 text-slate-600",
    icon: XCircle,
  },
};

export default function SupportTicketStatusBadge({
  status,
}: SupportTicketStatusBadgeProps) {
  const config = statusStyles[status];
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
      {formatSupportStatus(status)}
    </span>
  );
}
