"use client";

import ErrorState from "@/components/loans/error-state";

export default function LoansError({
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
      <ErrorState
        title="Unable to open Loans"
        message={
          error.message ||
          "An unexpected error occurred while loading the Loans area."
        }
        onRetry={reset}
      />
    </div>
  );
}
