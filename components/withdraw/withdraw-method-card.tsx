"use client";

import {
  Building2,
  ChevronRight,
  CreditCard,
  Smartphone,
  WalletCards,
} from "lucide-react";

import FeeBadge from "@/components/withdraw/fee-badge";
import type { WithdrawalMethodView } from "@/types/withdrawal-method";

const ICONS = {
  BANK_TRANSFER: Building2,
  DEBIT_CARD: CreditCard,
  MOBILE_WALLET: Smartphone,
  NOVERA_WALLET: WalletCards,
} as const;

type WithdrawMethodCardProps = {
  method: WithdrawalMethodView;
  selected: boolean;
  onSelect: (methodId: string) => void;
};

export default function WithdrawMethodCard({
  method,
  selected,
  onSelect,
}: WithdrawMethodCardProps) {
  const Icon = ICONS[method.type];

  return (
    <button
      type="button"
      disabled={!method.enabled}
      onClick={() => onSelect(method.id)}
      className={[
        "flex w-full items-center gap-4 px-4 py-4 text-left transition",
        selected ? "bg-violet-50/70" : "hover:bg-slate-50",
        !method.enabled ? "cursor-not-allowed opacity-50" : "",
      ].join(" ")}
    >
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 text-white">
        <Icon className="size-6" aria-hidden="true" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block font-bold text-slate-950">
          {method.name}
        </span>
        <span className="mt-1 block text-sm text-slate-500">
          {method.description}
        </span>
      </span>

      <FeeBadge
        fixedFee={method.fee.fixedFee}
        percentageFee={method.fee.percentageFee}
        currency={method.limits.currency}
      />

      <ChevronRight className="size-5 shrink-0 text-slate-400" />
    </button>
  );
}
