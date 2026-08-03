"use client";

import {
  Building2,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Smartphone,
  WalletCards,
} from "lucide-react";

import FeeBadge from "@/components/withdraw/fee-badge";
import type { WithdrawalMethodView } from "@/types/withdrawal-method";

const METHOD_ICONS = {
  BANK_TRANSFER: Building2,
  DEBIT_CARD: CreditCard,
  MOBILE_WALLET: Smartphone,
  NOVERA_WALLET: WalletCards,
} as const;

const METHOD_ICON_STYLES = {
  BANK_TRANSFER:
    "bg-gradient-to-br from-violet-500 to-purple-700",
  DEBIT_CARD:
    "bg-gradient-to-br from-blue-500 to-blue-700",
  MOBILE_WALLET:
    "bg-gradient-to-br from-emerald-400 to-emerald-600",
  NOVERA_WALLET:
    "bg-gradient-to-br from-orange-400 to-orange-600",
} as const;

type WithdrawMethodCardProps = {
  method: WithdrawalMethodView;
  selected: boolean;
  onSelect: (methodId: string) => void;
  disabled?: boolean;
};

export default function WithdrawMethodCard({
  method,
  selected,
  onSelect,
  disabled = false,
}: WithdrawMethodCardProps) {
  const Icon = METHOD_ICONS[method.type];

  const unavailable =
    disabled ||
    !method.enabled ||
    method.availability !== "AVAILABLE";

  const isComingSoon =
    method.availability === "COMING_SOON";

  return (
    <button
      type="button"
      disabled={unavailable}
      onClick={() => onSelect(method.id)}
      aria-pressed={selected}
      aria-label={`Select ${method.name}`}
      className={[
        "group relative flex w-full items-center gap-4 px-4 py-4 text-left transition",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500",
        selected
          ? "bg-violet-50/80"
          : "bg-white hover:bg-slate-50",
        unavailable
          ? "cursor-not-allowed opacity-55"
          : "cursor-pointer",
      ].join(" ")}
    >
      <span
        className={[
          "inline-flex size-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm",
          METHOD_ICON_STYLES[method.type],
        ].join(" ")}
      >
        <Icon className="size-6" aria-hidden="true" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate font-bold text-slate-950">
            {method.name}
          </span>

          {selected ? (
            <CheckCircle2
              className="size-4 shrink-0 text-violet-600"
              aria-hidden="true"
            />
          ) : null}
        </span>

        <span className="mt-1 block line-clamp-2 text-sm leading-5 text-slate-500">
          {method.description}
        </span>

        {isComingSoon ? (
          <span className="mt-1 block text-xs font-semibold text-amber-600">
            Coming soon
          </span>
        ) : null}
      </span>

      <span className="flex shrink-0 items-center gap-2">
        <FeeBadge
          fixedFee={method.fee.fixedFee}
          percentageFee={method.fee.percentageFee}
          currency={method.limits.currency}
        />

        <ChevronRight
          className={[
            "size-5 text-slate-400 transition-transform",
            !unavailable
              ? "group-hover:translate-x-0.5"
              : "",
          ].join(" ")}
          aria-hidden="true"
        />
      </span>
    </button>
  );
}
