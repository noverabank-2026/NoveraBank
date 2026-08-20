"use client";

import type { TransactionStatus } from "@prisma/client";
import {
  CheckCircle2,
  CircleDashed,
  Clock3,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from "lucide-react";

type AdminDepositStatusBadgeProps = {
  status: TransactionStatus;
};

const STATUS_CONFIG = {
  CREATED: {
    label: "Created",
    className:
      "border-slate-200 bg-slate-50 text-slate-700",
    icon: CircleDashed,
  },
  PENDING: {
    label: "Pending review",
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
    icon: Clock3,
  },
  PROCESSING: {
    label: "Processing",
    className:
      "border-blue-200 bg-blue-50 text-blue-700",
    icon: CircleDashed,
  },
  AUTHORIZED: {
    label: "Authorized",
    className:
      "border-indigo-200 bg-indigo-50 text-indigo-700",
    icon: CheckCircle2,
  },
  COMPLETED: {
    label: "Completed",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  FAILED: {
    label: "Not confirmed",
    className:
      "border-rose-200 bg-rose-50 text-rose-700",
    icon: ShieldAlert,
  },
  CANCELLED: {
    label: "Cancelled",
    className:
      "border-slate-200 bg-slate-100 text-slate-700",
    icon: XCircle,
  },
  REVERSED: {
    label: "Reversed",
    className:
      "border-purple-200 bg-purple-50 text-purple-700",
    icon: RotateCcw,
  },
  REFUNDED: {
    label: "Refunded",
    className:
      "border-cyan-200 bg-cyan-50 text-cyan-700",
    icon: RotateCcw,
  },
  PARTIALLY_REFUNDED: {
    label: "Partially refunded",
    className:
      "border-cyan-200 bg-cyan-50 text-cyan-700",
    icon: RotateCcw,
  },
  HELD: {
    label: "Held",
    className:
      "border-orange-200 bg-orange-50 text-orange-700",
    icon: ShieldAlert,
  },
} as const;

export default function AdminDepositStatusBadge({
  status,
}: AdminDepositStatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span
      className={[
        "inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 py-1",
        "text-[11px] font-bold",
        config.className,
      ].join(" ")}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {config.label}
    </span>
  );
}
