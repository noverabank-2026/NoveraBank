"use client";

import {
  Building2,
  CheckCircle2,
  CreditCard,
  Smartphone,
  WalletCards,
} from "lucide-react";

import DefaultDestinationBadge from "@/components/withdraw/destinations/default-destination-badge";
import DestinationActionsMenu from "@/components/withdraw/destinations/destination-actions-menu";
import VerifiedDestinationBadge from "@/components/withdraw/destinations/verified-destination-badge";
import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type DestinationCardProps = {
  destination: WithdrawalDestinationView;
  selected?: boolean;
  selectable?: boolean;
  onSelect?: (destinationId: string) => void;
  onEdit?: () => void;
  onSetDefault?: () => void;
  onDeactivate?: () => void;
  onDelete?: () => void;
};

const ICONS = {
  BANK_ACCOUNT: Building2,
  PAYMENT_CARD: CreditCard,
  MOBILE_WALLET: Smartphone,
  NOVERA_WALLET: WalletCards,
} as const;

function getPrimaryLabel(
  destination: WithdrawalDestinationView,
): string {
  return (
    destination.nickname ||
    destination.bankName ||
    destination.walletProvider ||
    destination.cardBrand ||
    "Withdrawal destination"
  );
}

function getSecondaryLabel(
  destination: WithdrawalDestinationView,
): string {
  if (destination.maskedIban) {
    return destination.maskedIban;
  }

  if (destination.cardLast4) {
    return `•••• •••• •••• ${destination.cardLast4}`;
  }

  if (destination.maskedWalletIdentifier) {
    return destination.maskedWalletIdentifier;
  }

  return destination.accountHolderName;
}

export default function DestinationCard({
  destination,
  selected = false,
  selectable = true,
  onSelect,
  onEdit,
  onSetDefault,
  onDeactivate,
  onDelete,
}: DestinationCardProps) {
  const Icon = ICONS[destination.kind];

  return (
    <article
      className={[
        "relative rounded-2xl border bg-white p-4 shadow-sm transition",
        selected
          ? "border-violet-500 ring-2 ring-violet-100"
          : "border-slate-200",
        selectable
          ? "hover:border-violet-300"
          : "",
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() =>
            selectable &&
            onSelect?.(destination.id)
          }
          disabled={!selectable || !destination.isActive}
          aria-pressed={selected}
          className="flex min-w-0 flex-1 items-start gap-3 text-left disabled:cursor-not-allowed"
        >
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-700 text-white shadow-sm">
            <Icon className="size-6" aria-hidden="true" />
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="truncate font-bold text-slate-950">
                {getPrimaryLabel(destination)}
              </span>

              {destination.isDefault ? (
                <DefaultDestinationBadge compact />
              ) : null}
            </span>

            <span className="mt-1 block truncate text-sm text-slate-600">
              {getSecondaryLabel(destination)}
            </span>

            <span className="mt-1 block truncate text-xs text-slate-400">
              {destination.accountHolderName}
            </span>

            <span className="mt-3 flex flex-wrap gap-2">
              <VerifiedDestinationBadge
                verified={destination.isVerified}
              />
            </span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          {selected ? (
            <CheckCircle2
              className="size-5 text-violet-600"
              aria-hidden="true"
            />
          ) : null}

          <DestinationActionsMenu
            isDefault={destination.isDefault}
            onEdit={onEdit}
            onSetDefault={onSetDefault}
            onDeactivate={onDeactivate}
            onDelete={onDelete}
          />
        </div>
      </div>
    </article>
  );
}
