import {
  CheckCircle2,
  CircleDollarSign,
} from "lucide-react";

import LoanProgress from "@/components/loans/loan-progress";

type RepaymentProgressProps = {
  principalAmount: number;
  outstandingPrincipal: number;
  currency: string;
  progressPercentage: number;
};

function formatMoney(
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.max(0, amount));
}

export default function RepaymentProgress({
  principalAmount,
  outstandingPrincipal,
  currency,
  progressPercentage,
}: RepaymentProgressProps) {
  const amountPaid = Math.max(
    0,
    principalAmount - outstandingPrincipal,
  );

  return (
    <section
      aria-labelledby="repayment-progress-title"
      className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="size-5" aria-hidden="true" />
        </span>

        <div>
          <h2
            id="repayment-progress-title"
            className="text-base font-black text-slate-950"
          >
            Repayment Progress
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Track how much of your principal has been repaid.
          </p>
        </div>
      </div>

      <div className="mt-5">
        <LoanProgress value={progressPercentage} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-emerald-50 p-3">
          <div className="flex items-center gap-2 text-emerald-700">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            <span className="text-xs font-semibold">
              Principal paid
            </span>
          </div>

          <p className="mt-2 text-sm font-black text-emerald-900">
            {formatMoney(amountPaid, currency)}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 p-3">
          <div className="flex items-center gap-2 text-slate-600">
            <CircleDollarSign className="size-4" aria-hidden="true" />
            <span className="text-xs font-semibold">
              Remaining
            </span>
          </div>

          <p className="mt-2 text-sm font-black text-slate-950">
            {formatMoney(outstandingPrincipal, currency)}
          </p>
        </div>
      </div>
    </section>
  );
}
