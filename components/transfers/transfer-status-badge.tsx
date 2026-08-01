import type { TransferDisplayStatus } from "@/lib/transfers/types";

type TransferStatusBadgeProps = Readonly<{
  status: TransferDisplayStatus;
}>;

const STYLES: Record<
  TransferDisplayStatus,
  { label: string; className: string }
> = {
  DRAFT: {
    label: "Draft",
    className: "bg-slate-100 text-slate-700",
  },
  QUOTED: {
    label: "Quoted",
    className: "bg-blue-50 text-blue-700",
  },
  AUTHORIZATION_REQUIRED: {
    label: "Authorization required",
    className: "bg-amber-50 text-amber-700",
  },
  PROCESSING: {
    label: "Processing",
    className: "bg-violet-50 text-violet-700",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700",
  },
  FAILED: {
    label: "Failed",
    className: "bg-rose-50 text-rose-700",
  },
  REVERSED: {
    label: "Reversed",
    className: "bg-orange-50 text-orange-700",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600",
  },
};

export default function TransferStatusBadge({
  status,
}: TransferStatusBadgeProps) {
  const style = STYLES[status];

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${style.className}`}
    >
      {style.label}
    </span>
  );
}
