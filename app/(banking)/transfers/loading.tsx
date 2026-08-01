import TransferSkeleton from "@/components/transfers/transfer-skeleton";

export default function TransfersLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading transfers"
    >
      <TransferSkeleton />
    </div>
  );
}
