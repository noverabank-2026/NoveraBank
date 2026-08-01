import { ArrowLeftRight } from "lucide-react";

type TransferEmptyStateProps = Readonly<{
  title: string;
  description: string;
}>;

export default function TransferEmptyState({
  title,
  description,
}: TransferEmptyStateProps) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
        <ArrowLeftRight className="size-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-slate-950">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}
