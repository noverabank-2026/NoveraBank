"use client";

import {
  useEffect,
} from "react";

import TransferErrorState from "@/components/transfers/transfer-error-state";

type TransfersErrorProps = Readonly<{
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}>;

export default function TransfersError({
  error,
  reset,
}: TransfersErrorProps) {
  useEffect(() => {
    console.error(
      "[TRANSFERS_PAGE_ERROR]",
      {
        name: error.name,
        message: error.message,
        digest: error.digest,
      },
    );
  }, [error]);

  return (
    <main className="flex min-h-[calc(100dvh-8rem)] items-center justify-center bg-slate-50 px-5 py-10">
      <div className="w-full max-w-md">
        <TransferErrorState
          description="We could not load the transfer page. Your banking information remains secure."
          onRetry={reset}
        />
      </div>
    </main>
  );
}
