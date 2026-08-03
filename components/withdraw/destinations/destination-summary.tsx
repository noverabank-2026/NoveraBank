import {
  Building2,
  CreditCard,
  Smartphone,
  WalletCards,
} from "lucide-react";

import DefaultDestinationBadge from "@/components/withdraw/destinations/default-destination-badge";
import VerifiedDestinationBadge from "@/components/withdraw/destinations/verified-destination-badge";
import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";

type DestinationSummaryProps = {
  destination: WithdrawalDestinationView;
};

const ICONS = {
  BANK_ACCOUNT: Building2,
  PAYMENT_CARD: CreditCard,
  MOBILE_WALLET: Smartphone,
  NOVERA_WALLET: WalletCards,
} as const;

export default function DestinationSummary({
  destination,
}: DestinationSummaryProps) {
  const Icon = ICONS[destination.kind];

  const identifier =
    destination.maskedIban ||
    (destination.cardLast4
      ? `•••• •••• •••• ${destination.cardLast4}`
      : destination.maskedWalletIdentifier) ||
    "Destination details";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
          <Icon className="size-6" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-bold text-slate-950">
              {destination.nickname ||
                destination.bankName ||
                destination.walletProvider ||
                destination.cardBrand ||
                "Withdrawal destination"}
            </h3>

            {destination.isDefault ? (
              <DefaultDestinationBadge compact />
            ) : null}
          </div>

          <p className="mt-1 truncate text-sm text-slate-600">
            {identifier}
          </p>

          <p className="mt-1 truncate text-xs text-slate-400">
            {destination.accountHolderName}
          </p>

          <div className="mt-3">
            <VerifiedDestinationBadge
              verified={destination.isVerified}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
