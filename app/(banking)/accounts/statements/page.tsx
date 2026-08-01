import type { Metadata } from "next";
import {
  ArrowLeft,
  FileText,
} from "lucide-react";
import Link from "next/link";

import AccountsEmptyState from "@/components/accounts/accounts-empty-state";
import {
  requireKycUser,
} from "@/lib/kyc/server";

export const metadata: Metadata = {
  title: "Account Statements | Novera Bank",
  description:
    "View and download your Novera Bank account statements.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AccountStatementsPage() {
  await requireKycUser();

  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <section className="bg-slate-950 px-5 pb-8 pt-5 text-white">
        <Link
          href="/accounts"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to accounts
        </Link>

        <h1 className="mt-5 text-3xl font-bold tracking-tight">
          Statements
        </h1>
        <p className="mt-2 text-sm text-white/65">
          View and download your monthly account statements.
        </p>
      </section>

      <section className="-mt-4 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <AccountsEmptyState
          title="No statements available"
          description="Your monthly account statements will appear here once statement generation is enabled."
          icon={FileText}
        />
      </section>
    </main>
  );
}
