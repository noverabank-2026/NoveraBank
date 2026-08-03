import type {
  LoanStatus,
} from "@prisma/client";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  CircleDollarSign,
  RefreshCw,
} from "lucide-react";

type LoanStatusBadgeProps = {
  status: LoanStatus;
};

type StatusPresentation = {
  label: string;
  className: string;
  icon:
    | typeof CheckCircle2
    | typeof Clock3
    | typeof AlertTriangle
    | typeof RefreshCw
    | typeof CircleDollarSign;
};

function formatStatusLabel(
  status: LoanStatus,
): string {
  return status
    .toLowerCase()
    .split("_")
    .map(
      (part) =>
        part.charAt(0).toUpperCase() +
        part.slice(1),
    )
    .join(" ");
}

function getStatusPresentation(
  status: LoanStatus,
): StatusPresentation {
  switch (status) {
    case "ACTIVE":
      return {
        label: "Active",
        className:
          "bg-emerald-50 text-emerald-700 ring-emerald-200",
        icon: CheckCircle2,
      };

    case "PENDING_DISBURSEMENT":
      return {
        label: "Pending Disbursement",
        className:
          "bg-amber-50 text-amber-700 ring-amber-200",
        icon: Clock3,
      };

    case "DELINQUENT":
      return {
        label: "Payment Overdue",
        className:
          "bg-red-50 text-red-700 ring-red-200",
        icon: AlertTriangle,
      };

    case "RESTRUCTURED":
      return {
        label: "Restructured",
        className:
          "bg-blue-50 text-blue-700 ring-blue-200",
        icon: RefreshCw,
      };

    case "PAID_OFF":
      return {
        label: "Completed",
        className:
          "bg-slate-100 text-slate-700 ring-slate-200",
        icon: CircleDollarSign,
      };

    default:
      return {
        label: formatStatusLabel(status),
        className:
          "bg-slate-100 text-slate-700 ring-slate-200",
        icon: Clock3,
      };
  }
}

export default function LoanStatusBadge({
  status,
}: LoanStatusBadgeProps) {
  const presentation =
    getStatusPresentation(status);

  const Icon = presentation.icon;

  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset",
        presentation.className,
      ].join(" ")}
    >
      <Icon
        className="size-3.5"
        aria-hidden="true"
      />
      {presentation.label}
    </span>
  );
}
