import type { Metadata } from "next";
import {
  ArrowLeft,
  Gauge,
} from "lucide-react";
import Link from "next/link";

import AccountsEmptyState from "@/components/accounts/accounts-empty-state";
import {
  requireKycUser,
} from "@/lib/kyc/server";

export const metadata: Metadata = {
  title: "Account Limits | Novera Bank",
  description:
    "Review your Novera Bank account and transaction limits.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AccountLimitsPage() {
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
          Account Limits
        </h1>
        <p className="mt-2 text-sm text-white/65">
          Review limits applied to your account activity.
        </p>
      </section>

      <section className="-mt-4 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <AccountsEmptyState
          title="No limits configured"
          description="Your account limits will appear here once the limits service is enabled."
          icon={Gauge}
        />
      </section>
    </main>
  );
}
