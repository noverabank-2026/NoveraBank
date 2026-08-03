import {
  Landmark,
  WalletCards,
} from "lucide-react";

import type {
  DepositMethod,
} from "@/lib/deposits/enums";

type PaymentMethodSummaryProps = {
  method: DepositMethod;
  processingTime: string;
  onChange?: () => void;
};

export default function PaymentMethodSummary({
  method,
  processingTime,
  onChange,
}: PaymentMethodSummaryProps) {
  const isBank =
    method === "BANK_TRANSFER";
  const Icon = isBank
    ? Landmark
    : WalletCards;

  return (
    <section className="rounded-[22px] border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
          <Icon
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-black text-slate-950">
            {isBank
              ? "Bank Transfer"
              : "Crypto USDT (TRC20)"}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Processing time:{" "}
            {processingTime}
          </p>
        </div>

        {onChange ? (
          <button
            type="button"
            onClick={onChange}
            className="text-xs font-black text-violet-700"
          >
            Change
          </button>
        ) : null}
      </div>
    </section>
  );
}
