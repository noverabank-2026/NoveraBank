"use client";

import { useState } from "react";

import AccountSelectorSheet from "@/components/transfers/account-selector-sheet";
import SourceAccountCard from "@/components/transfers/source-account-card";
import type { TransferSourceAccount } from "@/lib/transfers/types";

type SourceAccountSelectorProps = Readonly<{
  accounts: TransferSourceAccount[];
  selectedAccountId: string;
  onChange: (accountId: string) => void;
}>;

export default function SourceAccountSelector({
  accounts,
  selectedAccountId,
  onChange,
}: SourceAccountSelectorProps) {
  const [open, setOpen] = useState(false);
  const selectedAccount =
    accounts.find((account) => account.id === selectedAccountId) ?? accounts[0];

  if (!selectedAccount) {
    return null;
  }

  return (
    <section className="mx-5 mt-5 rounded-[28px] border border-white/10 bg-slate-900/80 p-4">
      <p className="mb-3 text-sm font-medium text-white/70">From</p>

      <SourceAccountCard
        account={selectedAccount}
        onSelect={() => setOpen(true)}
      />

      <AccountSelectorSheet
        open={open}
        accounts={accounts}
        selectedAccountId={selectedAccount.id}
        onClose={() => setOpen(false)}
        onSelect={(accountId) => {
          onChange(accountId);
          setOpen(false);
        }}
      />
    </section>
  );
}
