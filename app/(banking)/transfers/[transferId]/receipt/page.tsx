import type { Metadata } from "next";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  formatMoney,
  formatTransferDate,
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
  title: "Transfer Receipt | Novera Bank",
  description:
    "View and download your Novera Bank transfer receipt.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type TransferReceiptPageProps = Readonly<{
  params: Promise<{
    transferId: string;
  }>;
}>;

type ReceiptUser = {
  firstName: string;
  middleName: string | null;
  lastName: string;
};

function fullName(
  user: ReceiptUser,
): string {
  return [
    user.firstName,
    user.middleName,
    user.lastName,
  ]
    .filter(
      (
        value,
      ): value is string =>
        typeof value === "string" &&
        value.trim().length > 0,
    )
    .join(" ");
}

function ReceiptRow({
  label,
  value,
}: Readonly<{
  label: string;
  value: string;
}>) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-3 last:border-b-0">
      <dt className="text-sm text-slate-500">
        {label}
      </dt>

      <dd className="max-w-[60%] break-words text-right text-sm font-semibold text-slate-950">
        {value}
      </dd>
    </div>
  );
}

export default async function TransferReceiptPage({
  params,
}: TransferReceiptPageProps) {
  const authenticatedUser =
    await requireKycUser();

  const resolvedParams =
    await params;

  const parsedTransferId =
    transferIdSchema.safeParse(
      resolvedParams.transferId,
    );

  if (!parsedTransferId.success) {
    notFound();
  }

  const transfer =
    await getTransferByIdForUser(
      authenticatedUser.id,
      parsedTransferId.data,
    );

  if (
    !transfer ||
    !transfer.fromAccount ||
    !transfer.toAccount ||
    !transfer.transaction
  ) {
    notFound();
  }

  const transferDate =
    transfer.completedAt ??
    transfer.createdAt;

  const senderName = fullName(
    transfer.fromAccount.user,
  );

  const recipientName = fullName(
    transfer.toAccount.user,
  );

  const senderAccount =
    maskAccountNumber(
      transfer.fromAccount.accountNumber,
    );

  const recipientAccount =
    maskAccountNumber(
      transfer.toAccount.accountNumber,
    );

  const formattedAmount =
    formatMoney(
      transfer.amount.toString(),
      transfer.currency,
    );

  const formattedFee =
    formatMoney(
      transfer.feeAmount.toString(),
      transfer.currency,
    );

  const receiptDownloadUrl =
    `/api/banking/transfers/${encodeURIComponent(
      transfer.id,
    )}/receipt`;

  return (
    <main className="min-h-screen bg-slate-100 pb-28">
      <section className="bg-slate-950 px-5 pb-8 pt-[max(1.25rem,env(safe-area-inset-top))] text-white">
        <Link
          href={`/transfers/${transfer.id}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <ArrowLeft
            className="size-4"
            aria-hidden="true"
          />
          Back to transfer
        </Link>

        <h1 className="mt-5 text-3xl font-bold tracking-tight">
          Transfer Receipt
        </h1>
      </section>

      <section className="-mt-4 px-5 pb-10">
        <article className="mx-auto max-w-xl overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-xl">
          <header className="bg-gradient-to-br from-violet-600 to-blue-600 p-6 text-center text-white">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-white/15">
              <CheckCircle2
                className="size-7"
                aria-hidden="true"
              />
            </div>

            <p className="mt-4 text-sm text-white/75">
              Novera Bank
            </p>

            <h2 className="mt-1 text-2xl font-bold">
              Instant Transfer Receipt
            </h2>

            <p className="mt-4 text-4xl font-bold tracking-tight">
              {formattedAmount}
            </p>
          </header>

          <div className="p-6">
            <dl>
              <ReceiptRow
                label="Reference"
                value={
                  transfer.transaction.reference
                }
              />

              <ReceiptRow
                label="Status"
                value={transfer.status}
              />

              <ReceiptRow
                label="Date"
                value={formatTransferDate(
                  transferDate,
                )}
              />

              <ReceiptRow
                label="Sender"
                value={senderName}
              />

              <ReceiptRow
                label="Sender account"
                value={senderAccount}
              />

              <ReceiptRow
                label="Recipient"
                value={recipientName}
              />

              <ReceiptRow
                label="Recipient account"
                value={recipientAccount}
              />

              <ReceiptRow
                label="Transfer fee"
                value={formattedFee}
              />
            </dl>

            <a
              href={receiptDownloadUrl}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-sm font-bold text-white shadow-sm transition hover:brightness-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-violet-200"
            >
              <Download
                className="size-4"
                aria-hidden="true"
              />
              Download PDF
            </a>

            <p className="mt-4 text-center text-xs leading-5 text-slate-400">
              This receipt confirms the transfer information recorded by Novera Bank.
            </p>
          </div>
        </article>
      </section>
    </main>
  );
}