"use client";

import type {
  CardRequestStatus,
  DeliveryStatus,
} from "@prisma/client";

type StatusValue =
  | CardRequestStatus
  | DeliveryStatus;

const STATUS_STYLES: Record<
  string,
  string
> = {
  PENDING:
    "border-amber-200 bg-amber-50 text-amber-700",
  APPROVED:
    "border-emerald-200 bg-emerald-50 text-emerald-700",
  IN_PRODUCTION:
    "border-violet-200 bg-violet-50 text-violet-700",
  PREPARING:
    "border-violet-200 bg-violet-50 text-violet-700",
  SHIPPED:
    "border-blue-200 bg-blue-50 text-blue-700",
  IN_TRANSIT:
    "border-sky-200 bg-sky-50 text-sky-700",
  DELIVERED:
    "border-emerald-200 bg-emerald-50 text-emerald-700",
  REJECTED:
    "border-red-200 bg-red-50 text-red-700",
  FAILED:
    "border-red-200 bg-red-50 text-red-700",
  RETURNED:
    "border-orange-200 bg-orange-50 text-orange-700",
  CANCELLED:
    "border-slate-200 bg-slate-100 text-slate-700",
};

function labelForStatus(
  value: string,
): string {
  return value
    .toLowerCase()
    .split("_")
    .map(
      (part) =>
        part.charAt(0).toUpperCase() +
        part.slice(1),
    )
    .join(" ");
}

interface AdminCardStatusBadgeProps {
  status: StatusValue;
}

export default function AdminCardStatusBadge({
  status,
}: AdminCardStatusBadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full border",
        "px-2.5 py-1 text-xs font-semibold",
        STATUS_STYLES[status] ??
          "border-slate-200 bg-slate-50 text-slate-700",
      ].join(" ")}
    >
      {labelForStatus(status)}
    </span>
  );
}
