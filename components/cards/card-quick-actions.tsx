"use client";

import {
  Eye,
  Gauge,
  LockKeyhole,
  Plus,
  Settings,
} from "lucide-react";

import CardQuickActionItem, {
  type CardQuickAction,
} from "@/components/cards/card-quick-action-item";

type CardQuickActionsProps = Readonly<{
  selectedCardId?: string | null;
}>;

export default function CardQuickActions({
  selectedCardId,
}: CardQuickActionsProps) {
  const encodedCardId = selectedCardId
    ? encodeURIComponent(selectedCardId)
    : null;

  const cardQuery = encodedCardId
    ? `?card=${encodedCardId}`
    : "";

  const actions: readonly CardQuickAction[] = [
    {
      label: "View Details",
      href: encodedCardId
        ? `/cards/${encodedCardId}`
        : "/cards",
      icon: Eye,
      backgroundClassName:
        "bg-gradient-to-br from-violet-500 to-indigo-600",
    },
    {
      label: "Lock Card",
      href: `/cards/lock${cardQuery}`,
      icon: LockKeyhole,
      backgroundClassName:
        "bg-gradient-to-br from-blue-500 to-blue-700",
    },
    {
      label: "Card Settings",
      href: `/cards/settings${cardQuery}`,
      icon: Settings,
      backgroundClassName:
        "bg-gradient-to-br from-emerald-400 to-emerald-600",
    },
    {
      label: "Limits",
      href: `/cards/limits${cardQuery}`,
      icon: Gauge,
      backgroundClassName:
        "bg-gradient-to-br from-fuchsia-500 to-violet-700",
    },
    {
      label: "Add Card",
      href: "/cards/add",
      icon: Plus,
      backgroundClassName:
        "bg-gradient-to-br from-slate-600 to-slate-800",
    },
  ];

  return (
    <section
      aria-label="Card quick actions"
      className="-mt-1 px-5"
    >
      <div className="grid grid-cols-5 gap-1 rounded-[26px] border border-white/5 bg-slate-900/95 px-2 py-4 shadow-xl">
        {actions.map((action) => (
          <CardQuickActionItem
            key={action.label}
            action={action}
          />
        ))}
      </div>
    </section>
  );
}