"use client";

import AccountShortcutItem from "@/components/accounts/account-shortcut-item";
import type { AccountShortcut } from "@/lib/accounts/types";

type AccountShortcutsProps = Readonly<{ items: readonly AccountShortcut[] }>;

export default function AccountShortcuts({ items }: AccountShortcutsProps) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <AccountShortcutItem key={item.title} item={item} />
      ))}
    </div>
  );
}
