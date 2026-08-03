"use client";

import Link from "next/link";

import LoansHeader from "@/components/loans/loans-header";

export default function LoanDocumentsPage() {
  return (
    <>
      <LoansHeader
        title="Loan Documents"
        subtitle="Open a loan or application to view its related documents."
        showBackButton
      />

      <div className="space-y-4 px-4 pb-8">
        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-black text-slate-950">
            Application documents
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Supporting documents are attached to a specific loan application.
          </p>

          <Link
            href="/loans/history"
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-2xl bg-violet-600 px-4 text-sm font-black text-white"
          >
            View Applications
          </Link>
        </section>

        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-black text-slate-950">
            Active loan documents
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Open a loan from My Loans to access contracts and supporting documents.
          </p>

          <Link
            href="/loans"
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-2xl border border-violet-200 bg-violet-50 px-4 text-sm font-black text-violet-700"
          >
            Go to My Loans
          </Link>
        </section>
      </div>
    </>
  );
}
