"use client";

import { ArrowLeftRight, CreditCard, Plus, Send } from "lucide-react";
import Link from "next/link";
import type { AccountQuickAction, AccountQuickActionIconName } from "@/lib/accounts/types";

type AccountsQuickActionItemProps = Readonly<{ item: AccountQuickAction }>;

const ICONS: Record<AccountQuickActionIconName, typeof Plus> = {
  transfer: Send,
  add: Plus,
  internal: ArrowLeftRight,
  cards: CreditCard,
};

export default function AccountsQuickActionItem({ item }: AccountsQuickActionItemProps) {
  const Icon = ICONS[item.iconName];

  return (
    <Link
      href={item.href}
      className="group flex min-h-36 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-3 py-4 text-center transition hover:border-violet-200 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
    >
      <span className={`flex size-12 items-center justify-center rounded-full text-white ${item.iconBackgroundClassName}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="mt-3 text-sm font-bold text-slate-950">{item.title}</span>
      <span className="mt-1 text-xs leading-5 text-slate-500">{item.description}</span>
    </Link>
  );
}
