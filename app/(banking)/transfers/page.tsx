"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  useRouter,
} from "next/navigation";

import TransferContent from "@/components/transfers/transfer-content";
import TransferErrorState from "@/components/transfers/transfer-error-state";
import TransferSkeleton from "@/components/transfers/transfer-skeleton";
import type {
  TransferHistoryItemData,
  TransferQuote,
  TransferSourceAccount,
} from "@/lib/transfers/types";
import {
  TRANSFER_QUICK_AMOUNTS,
} from "@/lib/transfers/constants";

type EligibleAccountsResponse = {
  success?: boolean;
  accounts?: TransferSourceAccount[];
  message?: string;
};

type TransferHistoryResponse = {
  success?: boolean;
  transfers?: TransferHistoryItemData[];
  message?: string;
};

type QuoteResponse = {
  success?: boolean;
  quote?: TransferQuote;
  message?: string;
};

export default function TransfersPage() {
  const router = useRouter();

  const [accounts, setAccounts] =
    useState<TransferSourceAccount[]>([]);
  const [transfers, setTransfers] =
    useState<TransferHistoryItemData[]>([]);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] =
    useState<string | null>(null);

  const loadPageData = useCallback(
    async () => {
      setLoading(true);
      setError(null);

      try {
        const [
          accountsResponse,
          transfersResponse,
        ] = await Promise.all([
          fetch(
            "/api/banking/transfers/eligible-accounts",
            {
              cache: "no-store",
              credentials:
                "same-origin",
            },
          ),
          fetch(
            "/api/banking/transfers?page=1&pageSize=10",
            {
              cache: "no-store",
              credentials:
                "same-origin",
            },
          ),
        ]);

        const accountsPayload =
          (await accountsResponse.json()) as EligibleAccountsResponse;

        const transfersPayload =
          (await transfersResponse.json()) as TransferHistoryResponse;

        if (!accountsResponse.ok) {
          throw new Error(
            accountsPayload.message ||
              "Eligible accounts could not be loaded.",
          );
        }

        if (!transfersResponse.ok) {
          throw new Error(
            transfersPayload.message ||
              "Transfer history could not be loaded.",
          );
        }

        setAccounts(
          accountsPayload.accounts ?? [],
        );
        setTransfers(
          transfersPayload.transfers ?? [],
        );
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "The transfer page could not be loaded.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadPageData();
  }, [loadPageData]);

  const createQuote = useCallback(
    async (input: {
      sourceAccountId: string;
      recipientAccountId: string;
      amount: string;
      currency: string;
    }): Promise<void> => {
      const response = await fetch(
        "/api/banking/transfers/quote",
        {
          method: "POST",
          cache: "no-store",
          credentials: "same-origin",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(input),
        },
      );

      const payload =
        (await response.json()) as QuoteResponse;

      if (
        !response.ok ||
        !payload.quote
      ) {
        throw new Error(
          payload.message ||
            "The transfer quote could not be created.",
        );
      }

      router.push(
        `/transfers/review?quote=${encodeURIComponent(
          payload.quote.token,
        )}`,
      );
    },
    [router],
  );

  if (loading) {
    return <TransferSkeleton />;
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-10">
        <TransferErrorState
          description={error}
          onRetry={() => {
            void loadPageData();
          }}
        />
      </main>
    );
  }

  if (accounts.length === 0) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-10">
        <TransferErrorState
          title="No eligible account"
          description="You need an active and verified Novera account before you can send money."
        />
      </main>
    );
  }

  return (
    <TransferContent
      accounts={accounts}
      transfers={transfers}
      quickAmounts={
        TRANSFER_QUICK_AMOUNTS
      }
      onCreateQuote={createQuote}
    />
  );
}
