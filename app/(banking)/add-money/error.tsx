"use client";

import AddMoneyErrorState from "@/components/add-money/error-state";

export default function AddMoneyError({
  error,
  reset,
}: {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}) {
  return (
    <div className="px-4 py-8">
      <AddMoneyErrorState
        title="Unable to open Add Money"
        message={
          error.message ||
          "An unexpected error occurred while loading Add Money."
        }
        onRetry={reset}
      />
    </div>
  );
}
