import { Landmark } from "lucide-react";
import Link from "next/link";
import AccountListItem from "@/components/accounts/account-list-item";
import AccountsEmptyState from "@/components/accounts/accounts-empty-state";
import type { AccountListItemData } from "@/lib/accounts/types";

type AccountsSectionProps = Readonly<{ accounts: AccountListItemData[] }>;

export default function AccountsSection({ accounts }: AccountsSectionProps) {
  return (
    <section className="px-5 pt-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[20px] font-bold tracking-tight text-slate-950">My Accounts</h2>
        <Link href="/accounts" className="rounded-lg px-2 py-1 text-sm font-semibold text-violet-600 transition hover:bg-violet-50">
          View All
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {accounts.length > 0 ? (
          accounts.map((account) => <AccountListItem key={account.id} account={account} />)
        ) : (
          <AccountsEmptyState
            title="No accounts available"
            description="Your Novera accounts will appear here once they are created."
            icon={Landmark}
          />
        )}
      </div>
    </section>
  );
}
