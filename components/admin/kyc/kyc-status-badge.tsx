"use client";

import type { KycStatus } from "@prisma/client";

type KycStatusBadgeProps = {
  status: KycStatus;
  compact?: boolean;
};

const STATUS_STYLES: Record<
  KycStatus,
  {
    label: string;
    className: string;
  }
> = {
  NOT_STARTED: {
    label: "Not started",
    className:
      "border-slate-200 bg-slate-100 text-slate-700",
  },
  IN_PROGRESS: {
    label: "In progress",
    className:
      "border-blue-200 bg-blue-50 text-blue-700",
  },
  PENDING_REVIEW: {
    label: "Pending review",
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
  },
  VERIFIED: {
    label: "Verified",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  REJECTED: {
    label: "Rejected",
    className:
      "border-rose-200 bg-rose-50 text-rose-700",
  },
  EXPIRED: {
    label: "Information required",
    className:
      "border-orange-200 bg-orange-50 text-orange-700",
  },
  MANUAL_REVIEW: {
    label: "Manual review",
    className:
      "border-violet-200 bg-violet-50 text-violet-700",
  },
};

export default function KycStatusBadge({
  status,
  compact = false,
}: KycStatusBadgeProps) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={[
        "inline-flex items-center rounded-full border font-semibold",
        compact
          ? "px-2.5 py-1 text-[11px]"
          : "px-3 py-1.5 text-xs",
        style.className,
      ].join(" ")}
    >
      {style.label}
    </span>
  );
}
