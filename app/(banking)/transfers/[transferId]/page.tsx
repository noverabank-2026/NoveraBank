import type { Metadata } from "next";
import {
  ArrowLeft,
  FileText,
  Landmark,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import TransferStatusBadge from "@/components/transfers/transfer-status-badge";
import {
  formatMoney,
  formatTransferDate,
  mapTransferStatus,
  maskAccountNumber,
} from "@/lib/transfers/formatters";
import {
  getTransferByIdForUser,
} from "@/lib/transfers/transfer-queries";
import {
  transferIdSchema,
} from "@/lib/transfers/validation";
import {
  requireKycUser,
} from "@/lib/kyc/server";

export const metadata: Metadata = {
  title: "Transfer Details | Novera Bank",
  description:
    "View the details of a Novera Bank transfer.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type TransferDetailsPageProps = Readonly<{
  params: Promise<{
    transferId: string;
  }>;
}>;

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

function DetailItem({
  label,
  value,
}: Readonly<{
  label: string;
  value: string;
}>) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-all text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  );
}

export default async function TransferDetailsPage({
  params,
}: TransferDetailsPageProps) {
  const user = await requireKycUser();
  const resolvedParams = await params;

  const parsedTransferId =
    transferIdSchema.safeParse(
      resolvedParams.transferId,
    );

  if (!parsedTransferId.success) {
    notFound();
  }

  const transfer =
    await getTransferByIdForUser(
      user.id,
      parsedTransferId.data,
    );

  if (!transfer) {
    notFound();
  }

  if (
    !transfer.fromAccount ||
    !transfer.toAccount
  ) {
    notFound();
  }

  const incoming =
    transfer.toAccount.userId === user.id;

  const status = mapTransferStatus(
    transfer.status,
  );

  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <section className="bg-slate-950 px-5 pb-8 pt-[max(1.25rem,env(safe-area-inset-top))] text-white">
        <Link
          href="/transfers/history"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft
            className="size-4"
            aria-hidden="true"
          />
          Back to history
        </Link>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Transfer Details
            </h1>

            <p className="mt-2 text-sm text-white/65">
              {transfer.transaction.reference}
            </p>
          </div>

          <TransferStatusBadge
            status={status}
          />
        </div>
      </section>

      <section className="-mt-4 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <div className="mx-auto max-w-2xl space-y-6">
          <section className="rounded-3xl bg-gradient-to-br from-violet-600 to-blue-600 p-6 text-white shadow-lg">
            <p className="text-sm text-white/75">
              {incoming
                ? "Amount received"
                : "Amount sent"}
            </p>

            <p className="mt-2 text-4xl font-bold tracking-tight">
              {formatMoney(
                transfer.amount.toString(),
                transfer.currency,
              )}
            </p>

            <p className="mt-2 text-sm text-white/70">
              {formatTransferDate(
                transfer.completedAt ??
                  transfer.createdAt,
              )}
            </p>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <Landmark
                  className="size-5 text-violet-600"
                  aria-hidden="true"
                />

                <h2 className="text-lg font-bold text-slate-950">
                  Sender
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                <DetailItem
                  label="Name"
                  value={fullName(
                    transfer.fromAccount.user,
                  )}
                />

                <DetailItem
                  label="Account"
                  value={maskAccountNumber(
                    transfer.fromAccount
                      .accountNumber,
                  )}
                />
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <UserRound
                  className="size-5 text-violet-600"
                  aria-hidden="true"
                />

                <h2 className="text-lg font-bold text-slate-950">
                  Recipient
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                <DetailItem
                  label="Name"
                  value={fullName(
                    transfer.toAccount.user,
                  )}
                />

                <DetailItem
                  label="Account"
                  value={maskAccountNumber(
                    transfer.toAccount
                      .accountNumber,
                  )}
                />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-950">
              Transfer information
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <DetailItem
                label="Reference"
                value={
                  transfer.transaction.reference
                }
              />

              <DetailItem
                label="Type"
                value={transfer.type}
              />

              <DetailItem
                label="Currency"
                value={transfer.currency}
              />

              <DetailItem
                label="Fee"
                value={formatMoney(
                  transfer.feeAmount.toString(),
                  transfer.currency,
                )}
              />
            </div>
          </section>

          <Link
            href={`/transfers/${transfer.id}/receipt`}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
          >
            <FileText
              className="size-4"
              aria-hidden="true"
            />
            View receipt
          </Link>
        </div>
      </section>
    </main>
  );
}