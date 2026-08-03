import LoanCard from "@/components/loans/loan-card";
import type {
  LoanTabValue,
} from "@/components/loans/loan-tab-button";
import type {
  LoanSummary,
} from "@/types/loan";

type LoanListProps = {
  loans: LoanSummary[];
  activeTab?: LoanTabValue;
  emptyTitle?: string;
  emptyDescription?: string;
};

function matchesTab(
  loan: LoanSummary,
  tab: LoanTabValue,
): boolean {
  switch (tab) {
    case "ALL":
      return true;

    case "ACTIVE":
      return [
        "ACTIVE",
        "DELINQUENT",
        "RESTRUCTURED",
      ].includes(loan.status);

    case "PENDING":
      return (
        loan.status ===
        "PENDING_DISBURSEMENT"
      );

    case "COMPLETED":
      return (
        loan.status === "PAID_OFF"
      );
  }
}

export default function LoanList({
  loans,
  activeTab = "ALL",
  emptyTitle = "No loans found",
  emptyDescription =
    "Your loans and approved applications will appear here.",
}: LoanListProps) {
  const filteredLoans = loans.filter(
    (loan) =>
      matchesTab(
        loan,
        activeTab,
      ),
  );

  if (filteredLoans.length === 0) {
    return (
      <section className="rounded-[24px] border border-dashed border-slate-300 bg-white p-6 text-center">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-violet-50 text-2xl">
          💳
        </span>

        <h3 className="mt-4 text-base font-black text-slate-950">
          {emptyTitle}
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {emptyDescription}
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-3">
      {filteredLoans.map(
        (loan) => (
          <LoanCard
            key={loan.id}
            loan={loan}
          />
        ),
      )}
    </div>
  );
}
