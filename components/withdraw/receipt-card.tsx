import type { WithdrawalReceiptView } from "@/types/withdraw";

function money(value: string, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(Number(value) || 0);
}

export default function ReceiptCard({
  receipt,
}: {
  receipt: WithdrawalReceiptView;
}) {
  return (
    <article className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
      <header className="border-b border-slate-200 pb-4">
        <h2 className="text-lg font-bold">Withdrawal Receipt</h2>
        <p className="mt-1 text-sm text-slate-500">
          Reference: {receipt.reference}
        </p>
      </header>

      <dl className="mt-4 space-y-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Status</dt>
          <dd className="font-bold">{receipt.status}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Method</dt>
          <dd className="font-bold">{receipt.method}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Amount</dt>
          <dd className="font-bold">
            {money(receipt.amount, receipt.currency)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Fee</dt>
          <dd className="font-bold">
            {money(receipt.fee, receipt.currency)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-slate-200 pt-4">
          <dt className="font-bold">Total deduction</dt>
          <dd className="font-bold text-violet-600">
            {money(receipt.totalDeduction, receipt.currency)}
          </dd>
        </div>
      </dl>
    </article>
  );
}
