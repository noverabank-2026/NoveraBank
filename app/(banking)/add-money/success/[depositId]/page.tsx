"use client";

import {
  useParams,
} from "next/navigation";

import AddMoneyErrorState from "@/components/add-money/error-state";
import AddMoneyHeader from "@/components/add-money/add-money-header";
import AddMoneyLoadingState from "@/components/add-money/loading-state";
import DepositSuccessCard from "@/components/add-money/success/deposit-success-card";
import {
  useDeposit,
} from "@/hooks/deposits/use-deposit";

export default function DepositSuccessPage() {
  const params = useParams<{
    depositId: string;
  }>();

  const {
    deposit,
    loading,
    error,
    refresh,
  } = useDeposit(params.depositId);

  return (
    <>
      <AddMoneyHeader
        title="Deposit Status"
        subtitle="Your deposit request has been submitted."
      />

      <div className="px-4 pb-8">
        {loading ? (
          <AddMoneyLoadingState />
        ) : error || !deposit ? (
          <AddMoneyErrorState
            message={
              error ||
              "The deposit request could not be loaded."
            }
            onRetry={() => {
              void refresh();
            }}
          />
        ) : (
          <DepositSuccessCard
            deposit={deposit}
          />
        )}
      </div>
    </>
  );
}
