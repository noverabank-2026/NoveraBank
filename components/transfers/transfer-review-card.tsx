import { ArrowDown, Landmark, UserRound } from "lucide-react";

import type { TransferReviewData } from "@/lib/transfers/types";

type TransferReviewCardProps = Readonly<{
  data: TransferReviewData;
}>;

export default function TransferReviewCard({
  data,
}: TransferReviewCardProps) {
  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="rounded-2xl bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <Landmark className="size-5 text-violet-600" aria-hidden="true" />
          <div>
            <p className="text-xs text-slate-500">From</p>
            <p className="mt-1 text-sm font-bold text-slate-950">
              {data.sourceAccountName}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-violet-100 text-violet-600">
          <ArrowDown className="size-4" aria-hidden="true" />
        </span>
      </div>

      <div className="rounded-2xl bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <UserRound className="size-5 text-violet-600" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs text-slate-500">To</p>
            <p className="mt-1 truncate text-sm font-bold text-slate-950">
              {data.recipientName}
            </p>
            <p className="mt-1 truncate text-xs text-slate-500">
              {data.recipientIdentifier}
            </p>
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 p-4">
          <dt className="text-xs text-slate-500">Amount</dt>
          <dd className="mt-1 text-lg font-bold text-slate-950">
            {data.formattedAmount}
          </dd>
        </div>
        <div className="rounded-2xl border border-slate-200 p-4">
          <dt className="text-xs text-slate-500">Fee</dt>
          <dd className="mt-1 text-lg font-bold text-slate-950">
            {data.formattedFee}
          </dd>
        </div>
      </dl>
    </section>
  );
}
