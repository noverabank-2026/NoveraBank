"use client";

import {
  BarChart3,
  CreditCard,
  Landmark,
  ShieldCheck,
  WalletCards,
  Plus,
  Send,
  ArrowDownToLine,
  MoreHorizontal,
} from "lucide-react";
import Link from "next/link";

import type {
  DashboardActionItem,
  DashboardIconName,
} from "@/lib/dashboard/constants";

type ServiceItemProps = Readonly<{
  item: DashboardActionItem;
}>;

const SERVICE_ICONS: Record<
  DashboardIconName,
  React.ComponentType<{
    className?: string;
    "aria-hidden"?: boolean;
  }>
> = {
  landmark: Landmark,
  "wallet-cards": WalletCards,
  analytics: BarChart3,
  security: ShieldCheck,

  // Icônes non utilisées ici mais conservées pour respecter le type
  plus: Plus,
  send: Send,
  withdraw: ArrowDownToLine,
  "credit-card": CreditCard,
  more: MoreHorizontal,
};

export default function ServiceItem({
  item,
}: ServiceItemProps) {
  const Icon = SERVICE_ICONS[item.iconName];

  return (
    <Link
      href={item.href}
      aria-label={item.label}
      className="group flex flex-col items-center justify-center gap-3 rounded-2xl px-2 py-4 text-center transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
    >
      <span
        className={`flex size-12 items-center justify-center rounded-2xl ${item.backgroundClassName}`}
      >
        <Icon
          className={`size-5 ${item.iconClassName}`}
          aria-hidden={true}
        />
      </span>

      <span className="text-sm font-semibold text-slate-900">
        {item.label}
      </span>
    </Link>
  );
}