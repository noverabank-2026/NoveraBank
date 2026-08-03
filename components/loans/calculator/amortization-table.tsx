import type {
  GeneratedLoanScheduleItem,
} from "@/types/loan-schedule";

type AmortizationTableProps = {
  installments:
    readonly GeneratedLoanScheduleItem[];
  currency: string;
  maxRows?: number;
};

function formatMoney(
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(amount);
}

function formatDate(
  date: Date,
): string {
  return new Intl.DateTimeFormat(
    "en-US",
    {
      year: "numeric",
      month: "short",
      day: "2-digit",
    },
  ).format(date);
}

export default function AmortizationTable({
  installments,
  currency,
  maxRows,
}: AmortizationTableProps) {
  const rows =
    typeof maxRows === "number"
      ? installments.slice(0, maxRows)
      : installments;

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
        <p className="text-sm font-semibold text-slate-600">
          No repayment schedule is available.
        </p>
      </div>
    );
  }

  return (
    <section
      aria-labelledby="amortization-title"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
    >
      <div className="border-b border-slate-200 px-4 py-4">
        <h2
          id="amortization-title"
          className="text-base font-black text-slate-950"
        >
          Estimated repayment schedule
        </h2>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          This schedule is indicative and may
          change after final loan approval.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[720px] w-full border-collapse text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-bold">
                No.
              </th>
              <th className="px-4 py-3 font-bold">
                Due date
              </th>
              <th className="px-4 py-3 font-bold">
                Principal
              </th>
              <th className="px-4 py-3 font-bold">
                Interest
              </th>
              <th className="px-4 py-3 font-bold">
                Fees
              </th>
              <th className="px-4 py-3 font-bold">
                Total
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map(
              (installment) => (
                <tr
                  key={
                    installment.installmentNumber
                  }
                  className="border-t border-slate-100"
                >
                  <td className="px-4 py-3 font-bold text-slate-950">
                    {
                      installment.installmentNumber
                    }
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(
                      installment.dueDate,
                    )}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {formatMoney(
                      installment.principalDue,
                      currency,
                    )}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {formatMoney(
                      installment.interestDue,
                      currency,
                    )}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {formatMoney(
                      installment.feeDue,
                      currency,
                    )}
                  </td>

                  <td className="px-4 py-3 font-black text-slate-950">
                    {formatMoney(
                      installment.totalDue,
                      currency,
                    )}
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>

      {maxRows !== undefined &&
      installments.length > rows.length ? (
        <div className="border-t border-slate-100 px-4 py-3 text-center text-xs font-semibold text-slate-500">
          Showing {rows.length} of{" "}
          {installments.length} installments.
        </div>
      ) : null}
    </section>
  );
}
