"use client";

import AccountsQuickActionItem from "@/components/accounts/accounts-quick-action-item";
import type { AccountQuickAction } from "@/lib/accounts/types";

type AccountsQuickActionsProps = Readonly<{ items: readonly AccountQuickAction[] }>;

export default function AccountsQuickActions({ items }: AccountsQuickActionsProps) {
  return (
    <section className="px-5 pt-6">
      <h2 className="text-[20px] font-bold tracking-tight text-slate-950">Quick Actions</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((item) => <AccountsQuickActionItem key={item.title} item={item} />)}
      </div>
    </section>
  );
}
