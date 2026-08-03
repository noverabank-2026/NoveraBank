import {
  Building2,
  CreditCard,
  Smartphone,
  WalletCards,
} from "lucide-react";

import AddDestinationButton from "@/components/withdraw/destinations/add-destination-button";
import type { WithdrawalMethodType } from "@prisma/client";

type DestinationEmptyStateProps = {
  methodType: WithdrawalMethodType;
  onAdd: () => void;
};

const METHOD_CONTENT = {
  BANK_TRANSFER: {
    title: "No bank account added yet",
    description:
      "Add an external bank account before continuing with your withdrawal.",
    label: "Add bank account",
    icon: Building2,
  },
  DEBIT_CARD: {
    title: "No payment card added yet",
    description:
      "Add an eligible tokenized payment card before continuing.",
    label: "Add payment card",
    icon: CreditCard,
  },
  MOBILE_WALLET: {
    title: "No mobile wallet added yet",
    description:
      "Add a supported mobile wallet before continuing.",
    label: "Add mobile wallet",
    icon: Smartphone,
  },
  NOVERA_WALLET: {
    title: "No Novera Wallet selected",
    description:
      "Connect your Novera Wallet before continuing.",
    label: "Connect Novera Wallet",
    icon: WalletCards,
  },
} as const;

export default function DestinationEmptyState({
  methodType,
  onAdd,
}: DestinationEmptyStateProps) {
  const content = METHOD_CONTENT[methodType];
  const Icon = content.icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
      <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
        <Icon className="size-7" aria-hidden="true" />
      </span>

      <h3 className="mt-4 text-base font-bold text-slate-950">
        {content.title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {content.description}
      </p>

      <div className="mt-5">
        <AddDestinationButton
          label={content.label}
          onClick={onAdd}
        />
      </div>
    </div>
  );
}
