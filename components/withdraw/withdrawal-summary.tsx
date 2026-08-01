import type { WithdrawalCalculationView } from "@/types/withdraw";

type WithdrawalSummaryProps = {
  calculation: WithdrawalCalculationView;
  methodName: string;
};

function money(value: string, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(Number(value) || 0);
}

export default function WithdrawalSummary({
  calculation,
  methodName,
}: WithdrawalSummaryProps) {
  return (
    <section>
      <h2 className="text-lg font-bold text-slate-950">
        Withdrawal Summary
      </h2>

      <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <dl className="space-y-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Amount</dt>
            <dd className="font-bold">
              {money(calculation.amount, calculation.currency)}
            </dd>
          </div>

          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">
              Withdrawal Method
            </dt>
            <dd className="text-right font-bold">{methodName}</dd>
          </div>

          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Processing Fee</dt>
            <dd className="font-bold">
              {money(
                calculation.fee.totalFee,
                calculation.currency,
              )}
            </dd>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <div className="flex justify-between gap-4">
              <dt className="font-bold">You Will Receive</dt>
              <dd className="text-lg font-bold text-violet-600">
                {money(
                  calculation.customerReceives,
                  calculation.receiveCurrency,
                )}
              </dd>
            </div>
          </div>
        </dl>
      </div>
    </section>
  );
}
