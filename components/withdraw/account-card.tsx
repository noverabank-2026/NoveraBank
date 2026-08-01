import { CreditCard } from "lucide-react";

import AvailableBalance from "@/components/withdraw/available-balance";
import IbanDisplay from "@/components/withdraw/iban-display";
import type { WithdrawalAccountView } from "@/types/withdraw";

type AccountCardProps = {
  account: WithdrawalAccountView;
  showBalance?: boolean;
};

export default function AccountCard({
  account,
  showBalance = true,
}: AccountCardProps) {
  return (
    <article className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-violet-600 via-purple-600 to-blue-600 p-5 text-white shadow-[0_18px_45px_rgba(79,70,229,0.28)]">
      <div className="pointer-events-none absolute -right-14 -top-10 size-44 rounded-full bg-white/10 blur-2xl" />

      <div className="relative flex items-center gap-4">
        <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-slate-950/20">
          <CreditCard className="size-7" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold">
            {account.displayName}
          </p>
          <div className="mt-1">
            <IbanDisplay iban={account.iban} compact />
          </div>
        </div>
      </div>

      {showBalance ? (
        <div className="relative mt-5">
          <AvailableBalance
            amount={account.availableBalance}
            currency={account.currency}
          />
        </div>
      ) : null}
    </article>
  );
}
