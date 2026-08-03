import {
  CheckCircle2,
  Circle,
  Landmark,
  WalletCards,
} from "lucide-react";

import type {
  DepositPaymentMethod,
} from "@/types/deposit-method";

type PaymentMethodCardProps = {
  method: DepositPaymentMethod;
  selected: boolean;
  onSelect: () => void;
};

export default function PaymentMethodCard({
  method,
  selected,
  onSelect,
}: PaymentMethodCardProps) {
  const isBank =
    method.method === "BANK_TRANSFER";

  const Icon = isBank
    ? Landmark
    : WalletCards;

  const processingTime =
    isBank
      ? method.configuration.processingTime
      : method.configuration.confirmationTime;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={[
        "flex min-h-20 w-full items-center gap-3 rounded-[22px] border bg-white p-4 text-left transition",
        selected
          ? "border-violet-500 ring-2 ring-violet-100"
          : "border-slate-200 hover:border-violet-200",
      ].join(" ")}
    >
      <span
        className={[
          "inline-flex size-12 shrink-0 items-center justify-center rounded-2xl text-white",
          isBank
            ? "bg-blue-600"
            : "bg-emerald-600",
        ].join(" ")}
      >
        <Icon
          className="size-6"
          aria-hidden="true"
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-black text-slate-950">
          {method.displayName}
        </span>
        <span className="mt-1 block text-xs text-slate-500">
          {isBank
            ? "Transfer from your bank account"
            : "Deposit via USDT TRC20 network"}
        </span>
      </span>

      <span className="rounded-lg bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-600">
        {processingTime}
      </span>

      {selected ? (
        <CheckCircle2
          className="size-5 shrink-0 text-violet-600"
          aria-hidden="true"
        />
      ) : (
        <Circle
          className="size-5 shrink-0 text-slate-300"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
