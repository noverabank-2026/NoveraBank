import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import TransferHistoryList from "@/components/transfers/transfer-history-list";
import {
  formatMoney,
  formatTransferDate,
  mapTransferStatus,
} from "@/lib/transfers/formatters";
import {
  getTransferHistory,
} from "@/lib/transfers/transfer-queries";
import type {
  TransferHistoryItemData,
} from "@/lib/transfers/types";
import {
  requireKycUser,
} from "@/lib/kyc/server";

export const metadata: Metadata = {
  title: "Transfer History | Novera Bank",
  description:
    "Review sent and received Novera Bank transfers.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function fullName(user: {
  firstName: string;
  middleName: string | null;
  lastName: string;
}): string {
  return [
    user.firstName,
    user.middleName,
    user.lastName,
  ]
    .filter(Boolean)
    .join(" ");
}

export default async function TransferHistoryPage() {
  const user = await requireKycUser();

  const records = await getTransferHistory(
    user.id,
    0,
    50,
  );

  const transfers: TransferHistoryItemData[] =
    records.flatMap((record) => {
      if (
        !record.fromAccount ||
        !record.toAccount ||
        !record.transaction
      ) {
        return [];
      }

      const incoming =
        record.toAccount.userId === user.id;

      const counterparty =
        incoming
          ? record.fromAccount.user
          : record.toAccount.user;

      const formattedAmount = `${incoming ? "+" : "-"}${formatMoney(
        record.amount.toString(),
        record.currency,
      )}`;

      const transferItem: TransferHistoryItemData = {
        id: record.id,
        reference:
          record.transaction.reference,
        direction: incoming
          ? "INCOMING"
          : "OUTGOING",
        counterpartyName:
          fullName(counterparty),
        amount:
          record.amount.toString(),
        formattedAmount,
        currency: record.currency,
        status:
          mapTransferStatus(
            record.status,
          ),
        createdAt:
          record.createdAt.toISOString(),
        formattedDate:
          formatTransferDate(
            record.createdAt,
          ),
      };

      return [transferItem];
    });

  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <section className="bg-[radial-gradient(circle_at_top_right,_rgba(79,70,229,0.28),_transparent_36%),linear-gradient(180deg,#020617_0%,#071228_100%)] px-5 pb-8 pt-[max(1.25rem,env(safe-area-inset-top))] text-white">
        <Link
          href="/transfers"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <ArrowLeft
            className="size-4"
            aria-hidden="true"
          />
          Back to transfer
        </Link>

        <h1 className="mt-5 text-3xl font-bold tracking-tight">
          My Transfers
        </h1>

        <p className="mt-2 text-sm text-white/65">
          Review your sent and received transfers.
        </p>
      </section>

      <section className="-mt-4 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <TransferHistoryList
          transfers={transfers}
        />
      </section>
    </main>
  );
}