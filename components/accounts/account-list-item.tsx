import { CreditCard } from "lucide-react";
import Link from "next/link";
import AccountContextMenu from "@/components/accounts/account-context-menu";
import AccountTypeBadge from "@/components/accounts/account-type-badge";
import type { AccountListItemData } from "@/lib/accounts/types";

type AccountListItemProps = Readonly<{ account: AccountListItemData }>;

export default function AccountListItem({ account }: AccountListItemProps) {
  return (
    <article className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4">
      <Link
        href={`/accounts/${account.publicId}`}
        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl text-white ${account.iconBackgroundClassName}`}
        aria-label={`Open ${account.displayName}`}
      >
        <CreditCard className="size-5" aria-hidden="true" />
      </Link>

      <Link href={`/accounts/${account.publicId}`} className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-[15px] font-bold text-slate-950">{account.displayName}</h3>
          <AccountTypeBadge kind={account.kind} />
        </div>
        <p className="mt-1 truncate text-xs tracking-[0.08em] text-slate-500">
          {account.maskedIban ?? account.maskedAccountNumber}
        </p>
      </Link>

      <div className="hidden text-right sm:block">
        <p className="text-[15px] font-bold text-slate-950">{account.formattedAvailableBalance}</p>
        <p className="mt-1 text-xs text-slate-500">Available Balance</p>
      </div>

      <AccountContextMenu accountId={account.publicId} iban={account.iban} />
    </article>
  );
}
