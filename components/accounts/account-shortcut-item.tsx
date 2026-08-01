"use client";

import { ChevronRight, FileText, ListChecks, Plus } from "lucide-react";
import Link from "next/link";
import type { AccountShortcut, AccountShortcutIconName } from "@/lib/accounts/types";

type AccountShortcutItemProps = Readonly<{ item: AccountShortcut }>;

const ICONS: Record<AccountShortcutIconName, typeof Plus> = {
  add: Plus,
  limits: ListChecks,
  statements: FileText,
};

export default function AccountShortcutItem({ item }: AccountShortcutItemProps) {
  const Icon = ICONS[item.iconName];

  return (
    <Link
      href={item.href}
      className="group flex min-h-[72px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-white transition hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
    >
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${item.iconBackgroundClassName}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{item.title}</span>
        <span className="mt-0.5 block truncate text-xs text-white/60">{item.description}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-white/50 transition group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}
