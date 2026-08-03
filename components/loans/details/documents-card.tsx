import {
  FileCheck2,
  FileText,
} from "lucide-react";
import Link from "next/link";

import type { LoanDocumentView } from "@/types/loan-document";

type DocumentsCardProps = {
  loanId: string;
  documents: LoanDocumentView[];
};

export default function DocumentsCard({
  loanId,
  documents,
}: DocumentsCardProps) {
  const approvedCount =
    documents.filter(
      (document) =>
        document.status === "APPROVED",
    ).length;

  return (
    <section
      aria-labelledby="loan-documents-title"
      className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <FileText className="size-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <h2
            id="loan-documents-title"
            className="text-base font-black text-slate-950"
          >
            Loan Documents
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Contracts and supporting documents.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-50 p-3">
          <p className="text-xs font-semibold text-slate-500">
            Total documents
          </p>

          <p className="mt-1 text-lg font-black text-slate-950">
            {documents.length}
          </p>
        </div>

        <div className="rounded-2xl bg-emerald-50 p-3">
          <div className="flex items-center gap-2 text-emerald-700">
            <FileCheck2 className="size-4" aria-hidden="true" />
            <span className="text-xs font-semibold">
              Approved
            </span>
          </div>

          <p className="mt-1 text-lg font-black text-emerald-900">
            {approvedCount}
          </p>
        </div>
      </div>

      <Link
        href={`/loans/${encodeURIComponent(
          loanId,
        )}/documents`}
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-2xl border border-violet-200 bg-violet-50 px-4 text-sm font-black text-violet-700 transition hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
      >
        View Documents
      </Link>
    </section>
  );
}
