import LoadingState from "@/components/loans/loading-state";

export default function ApplyLoanLoading() {
  return (
    <div className="px-4 py-6">
      <LoadingState
        cardCount={4}
        showSummary={false}
      />
    </div>
  );
}
