import DashboardEmptyState from "@/components/dashboard/dashboard-empty-state";
import AccountListItem from "@/components/dashboard/account-list-item";
import SectionHeader from "@/components/dashboard/section-header";
import { DASHBOARD_ROUTES } from "@/lib/dashboard/constants";
import type { DashboardAccount } from "@/lib/dashboard/types";
import { Landmark } from "lucide-react";

type AccountsSectionProps = {
  accounts: DashboardAccount[];
};

export default function AccountsSection({
  accounts,
}: AccountsSectionProps) {
  return (
    <section className="px-5 pt-6">
      <SectionHeader
        title="Accounts"
        actionLabel="View All"
        actionHref={DASHBOARD_ROUTES.accounts}
      />

      <div className="mt-4 space-y-3">
        {accounts.length > 0 ? (
          accounts.map((account) => (
            <AccountListItem
              key={account.id}
              account={account}
            />
          ))
        ) : (
          <DashboardEmptyState
            title="No account available"
            description="Your Novera account will appear here once it has been created."
            icon={Landmark}
          />
        )}
      </div>
    </section>
  );
}
