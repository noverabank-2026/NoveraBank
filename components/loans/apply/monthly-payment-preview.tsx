import {
  CalendarDays,
  CircleDollarSign,
} from "lucide-react";

type MonthlyPaymentPreviewProps = {
  monthlyPayment: number;
  totalRepayment: number;
  currency: string;
  termMonths: number;
};

function formatMoney(
  amount: number,
  currency: string,
): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export default function MonthlyPaymentPreview({
  monthlyPayment,
  totalRepayment,
  currency,
  termMonths,
}: MonthlyPaymentPreviewProps) {
  return (
    <section
      aria-labelledby="monthly-payment-preview-title"
      className="rounded-[24px] border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-5 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
          <CalendarDays
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <p
            id="monthly-payment-preview-title"
            className="text-xs font-bold uppercase tracking-[0.12em] text-violet-700"
          >
            Estimated monthly payment
          </p>

          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">
            {formatMoney(
              monthlyPayment,
              currency,
            )}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Over {termMonths} months
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-white/80 p-4">
        <div className="flex items-center gap-2 text-slate-500">
          <CircleDollarSign
            className="size-4"
            aria-hidden="true"
          />

          <p className="text-xs font-semibold">
            Estimated total repayment
          </p>
        </div>

        <p className="mt-2 text-base font-black text-slate-950">
          {formatMoney(
            totalRepayment,
            currency,
          )}
        </p>
      </div>
    </section>
  );
}
