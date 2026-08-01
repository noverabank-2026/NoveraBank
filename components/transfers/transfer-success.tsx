import { CheckCircle2, FileText, Home } from "lucide-react";
import Link from "next/link";

import type { TransferConfirmationResult } from "@/lib/transfers/types";

type TransferSuccessProps = Readonly<{
  transfer: TransferConfirmationResult;
}>;

export default function TransferSuccess({
  transfer,
}: TransferSuccessProps) {
  return (
    <section className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-sm">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <CheckCircle2 className="size-8" aria-hidden="true" />
      </div>

      <h1 className="mt-5 text-2xl font-bold text-slate-950">
        Transfer completed
      </h1>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Your transfer was processed successfully.
      </p>

      <div className="mt-5 rounded-2xl bg-slate-50 p-4">
        <p className="text-xs text-slate-500">Reference</p>
        <p className="mt-1 break-all text-sm font-bold text-slate-950">
          {transfer.reference}
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Link
          href={`/transfers/${transfer.transferId}/receipt`}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 text-sm font-bold text-slate-700"
        >
          <FileText className="size-4" aria-hidden="true" />
          View receipt
        </Link>

        <Link
          href="/dashboard"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 text-sm font-bold text-white"
        >
          <Home className="size-4" aria-hidden="true" />
          Back to dashboard
        </Link>
      </div>
    </section>
  );
}
