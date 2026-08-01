type CardStatusBadgeProps = Readonly<{
  status: string;
}>;

const STATUS_CLASSES: Record<
  string,
  string
> = {
  ACTIVE:
    "bg-emerald-50 text-emerald-700",
  REQUESTED:
    "bg-amber-50 text-amber-700",
  PENDING_VERIFICATION:
    "bg-amber-50 text-amber-700",
  FROZEN:
    "bg-blue-50 text-blue-700",
  BLOCKED:
    "bg-rose-50 text-rose-700",
  EXPIRED:
    "bg-slate-100 text-slate-600",
  CANCELLED:
    "bg-slate-100 text-slate-600",
};

export default function CardStatusBadge({
  status,
}: CardStatusBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
        STATUS_CLASSES[status] ??
        "bg-slate-100 text-slate-600"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}
