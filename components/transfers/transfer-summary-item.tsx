import type { LucideIcon } from "lucide-react";

type TransferSummaryItemProps = Readonly<{
  icon: LucideIcon;
  label: string;
  value: string;
  badge?: string;
}>;

export default function TransferSummaryItem({
  icon: Icon,
  label,
  value,
  badge,
}: TransferSummaryItemProps) {
  return (
    <div className="flex items-start gap-3 p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white text-violet-600">
        <Icon className="size-5" aria-hidden="true" />
      </span>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold text-slate-950">{value}</p>
          {badge ? (
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              {badge}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
