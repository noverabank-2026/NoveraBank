"use client";

import { Copy, FileText, Landmark, MoreVertical, Send } from "lucide-react";
import Link from "next/link";
import { useAccountContextMenu } from "@/hooks/accounts/use-account-context-menu";

type AccountContextMenuProps = Readonly<{
  accountId: string;
  iban: string | null;
}>;

export default function AccountContextMenu({ accountId, iban }: AccountContextMenuProps) {
  const { isOpen, toggle, close, menuRef } = useAccountContextMenu();

  const copyIban = async () => {
    if (!iban) return;
    await navigator.clipboard.writeText(iban.replace(/\s+/g, ""));
    close();
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        className="flex size-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        aria-label="Open account actions"
        aria-expanded={isOpen}
      >
        <MoreVertical className="size-5" aria-hidden="true" />
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-11 z-30 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          <Link href={`/accounts/${accountId}`} onClick={close} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <Landmark className="size-4" /> View details
          </Link>
          <button type="button" onClick={copyIban} disabled={!iban} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
            <Copy className="size-4" /> Copy IBAN
          </button>
          <Link href={`/transfers?accountId=${encodeURIComponent(accountId)}`} onClick={close} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <Send className="size-4" /> Transfer money
          </Link>
          <Link href={`/accounts/statements?accountId=${encodeURIComponent(accountId)}`} onClick={close} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <FileText className="size-4" /> View statements
          </Link>
        </div>
      ) : null}
    </div>
  );
}
