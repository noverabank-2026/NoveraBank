"use client";

import {
  ArrowRight,
  BadgeEuro,
  Coins,
  Copy,
} from "lucide-react";

import CopyField from "@/components/add-money/instructions/copy-field";
import ExchangeRateDisplay from "@/components/add-money/instructions/exchange-rate-display";

type CryptoAmountSummaryProps = Readonly<{
  amountEur: number;
  amountUsdt: number;
  exchangeRate: number;
}>;

function formatEur(
  amount: number,
): string {
  return new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  ).format(amount);
}

function formatUsdt(
  amount: number,
): string {
  return new Intl.NumberFormat(
    "en-US",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    },
  ).format(amount);
}

export default function CryptoAmountSummary({
  amountEur,
  amountUsdt,
  exchangeRate,
}: CryptoAmountSummaryProps) {
  const formattedAmountUsdt =
    formatUsdt(amountUsdt);

  const rawAmountUsdt =
    amountUsdt.toFixed(6);

  return (
    <section className="overflow-hidden rounded-[24px] border border-emerald-200 bg-emerald-50">
      <div className="border-b border-emerald-200 bg-white/70 px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Coins
              className="size-5"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-emerald-700">
              Exact USDT Amount to Send
            </p>

            <p className="mt-1 text-xs leading-5 text-emerald-800">
              Send exactly the amount shown below using the TRC20 network.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-4">
        <div className="rounded-[20px] bg-emerald-900 px-4 py-5 text-white shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-200">
            Amount to Send
          </p>

          <p className="mt-2 break-all text-3xl font-black tracking-tight sm:text-4xl">
            {formattedAmountUsdt}
            <span className="ml-2 text-lg font-black text-emerald-200">
              USDT
            </span>
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-emerald-100">
            <BadgeEuro
              className="size-4 shrink-0"
              aria-hidden="true"
            />

            <span>
              Deposit value:
              {" "}
              {formatEur(
                amountEur,
              )}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-white px-3 py-3 text-xs font-bold text-slate-600">
          <span>
            {formatEur(amountEur)}
          </span>

          <ArrowRight
            className="size-4 text-emerald-600"
            aria-hidden="true"
          />

          <span className="text-emerald-800">
            {formattedAmountUsdt} USDT
          </span>
        </div>

        <ExchangeRateDisplay
          rate={exchangeRate}
        />

        <div className="rounded-2xl border border-emerald-200 bg-white px-3">
          <CopyField
            label="USDT Amount"
            value={rawAmountUsdt}
            monospace
          />
        </div>

        <div className="flex items-start gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-3 py-3 text-blue-900">
          <Copy
            className="mt-0.5 size-4 shrink-0 text-blue-700"
            aria-hidden="true"
          />

          <p className="text-[11px] font-semibold leading-5">
            Copy the exact USDT amount above before opening your wallet. Sending a different amount may delay the review of your deposit.
          </p>
        </div>
      </div>
    </section>
  );
}