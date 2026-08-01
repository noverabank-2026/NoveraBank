import AccountCard from "@/components/withdraw/account-card";
import type { WithdrawalAccountView } from "@/types/withdraw";

export default function ReviewAccountCard({
  account,
}: {
  account: WithdrawalAccountView;
}) {
  return (
    <section>
      <p className="mb-3 text-sm font-medium text-slate-500">
        You are withdrawing from
      </p>
      <AccountCard account={account} />
    </section>
  );
}
