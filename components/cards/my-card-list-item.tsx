import {
  ChevronRight,
  CreditCard,
} from "lucide-react";
import Link from "next/link";

import CardStatusBadge from "@/components/cards/card-status-badge";
import CardTypeBadge from "@/components/cards/card-type-badge";

export type MyCardListItemData = {
  id: string;
  cardName: string;
  maskedNumber: string;
  type: string;
  status: string;
  formattedAmount: string;
  amountLabel: string;
};

type MyCardListItemProps = Readonly<{
  card: MyCardListItemData;
}>;

export default function MyCardListItem({
  card,
}: MyCardListItemProps) {
  return (
    <Link
      href={`/cards/${encodeURIComponent(
        card.id,
      )}`}
      className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-violet-200 hover:bg-violet-50/40"
    >
      <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-sm">
        <CreditCard
          className="size-6"
          aria-hidden="true"
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-slate-950">
          {card.cardName}
        </span>

        <span className="mt-2 flex flex-wrap items-center gap-2">
          <CardTypeBadge
            type={card.type}
          />
          <CardStatusBadge
            status={card.status}
          />
        </span>

        <span className="mt-2 block text-xs text-slate-500">
          {card.maskedNumber}
        </span>
      </span>

      <span className="text-right">
        <span className="block text-sm font-bold text-slate-950">
          {card.formattedAmount}
        </span>

        <span className="mt-1 block text-xs text-slate-500">
          {card.amountLabel}
        </span>
      </span>

      <ChevronRight
        className="size-5 shrink-0 text-slate-400"
        aria-hidden="true"
      />
    </Link>
  );
}
