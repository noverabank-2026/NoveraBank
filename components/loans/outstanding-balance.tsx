import {
  CircleDollarSign,
  TrendingDown,
} from "lucide-react";

type OutstandingBalanceProps = {
  outstandingPrincipal: number;
  principalAmount: number;
  currency: string;
  label?: string;
  compact?: boolean;
};

function normalizeAmount(
  value: number,
): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, value);
}

function formatMoney(
  amount: number,
  currency: string,
): string {
  const normalizedCurrency =
    currency.trim().toUpperCase() || "EUR";

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${normalizedCurrency}`;
  }
}

function calculateAmountPaid({
  principalAmount,
  outstandingPrincipal,
}: {
  principalAmount: number;
  outstandingPrincipal: number;
}): number {
  return Math.max(
    0,
    principalAmount -
      outstandingPrincipal,
  );
}

function calculatePaidPercentage({
  principalAmount,
  outstandingPrincipal,
}: {
  principalAmount: number;
  outstandingPrincipal: number;
}): number {
  if (principalAmount <= 0) {
    return 0;
  }

  const amountPaid =
    calculateAmountPaid({
      principalAmount,
      outstandingPrincipal,
    });

  return Math.min(
    100,
    Math.max(
      0,
      (amountPaid / principalAmount) *
        100,
    ),
  );
}

export default function OutstandingBalance({
  outstandingPrincipal,
  principalAmount,
  currency,
  label = "Outstanding balance",
  compact = false,
}: OutstandingBalanceProps) {
  const normalizedPrincipalAmount =
    normalizeAmount(principalAmount);

  const normalizedOutstandingPrincipal =
    Math.min(
      normalizedPrincipalAmount,
      normalizeAmount(
        outstandingPrincipal,
      ),
    );

  const amountPaid =
    calculateAmountPaid({
      principalAmount:
        normalizedPrincipalAmount,
      outstandingPrincipal:
        normalizedOutstandingPrincipal,
    });

  const paidPercentage =
    calculatePaidPercentage({
      principalAmount:
        normalizedPrincipalAmount,
      outstandingPrincipal:
        normalizedOutstandingPrincipal,
    });

  return (
    <section
      aria-labelledby="outstanding-balance-title"
      className={[
        "overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm",
        compact ? "p-4" : "p-5",
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
          <CircleDollarSign
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <p
            id="outstanding-balance-title"
            className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500"
          >
            {label}
          </p>

          <p
            className={[
              "mt-2 truncate font-black tracking-tight text-slate-950",
              compact
                ? "text-2xl"
                : "text-3xl",
            ].join(" ")}
          >
            {formatMoney(
              normalizedOutstandingPrincipal,
              currency,
            )}
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Remaining principal to repay
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-slate-500">
            Principal repaid
          </p>

          <p className="text-xs font-black text-slate-700">
            {paidPercentage.toFixed(0)}%
          </p>
        </div>

        <div
          role="progressbar"
          aria-label="Principal repayment progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(
            paidPercentage,
          )}
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-[width] duration-500"
            style={{
              width: `${paidPercentage}%`,
            }}
          />
        </div>
      </div>

      <div
        className={[
          "mt-5 grid gap-3",
          compact
            ? "grid-cols-1"
            : "grid-cols-2",
        ].join(" ")}
      >
        <div className="rounded-2xl bg-slate-50 p-3">
          <p className="text-xs font-semibold text-slate-500">
            Total borrowed
          </p>

          <p className="mt-1 truncate text-sm font-black text-slate-950">
            {formatMoney(
              normalizedPrincipalAmount,
              currency,
            )}
          </p>
        </div>

        <div className="rounded-2xl bg-emerald-50 p-3">
          <div className="flex items-center gap-2">
            <TrendingDown
              className="size-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />

            <p className="text-xs font-semibold text-emerald-700">
              Principal paid
            </p>
          </div>

          <p className="mt-1 truncate text-sm font-black text-emerald-900">
            {formatMoney(
              amountPaid,
              currency,
            )}
          </p>
        </div>
      </div>
    </section>
  );
}