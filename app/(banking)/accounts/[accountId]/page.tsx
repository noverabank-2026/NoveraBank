import type { Metadata } from "next";
import {
  ArrowLeft,
  Copy,
  CreditCard,
  Landmark,
  LockKeyhole,
  Send,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import {
  notFound,
} from "next/navigation";

import AccountTypeBadge from "@/components/accounts/account-type-badge";
import {
  getCustomerAccountByPublicId,
} from "@/lib/accounts/queries";
import {
  serializeAccountList,
} from "@/lib/accounts/serializers";
import {
  accountIdSchema,
} from "@/lib/accounts/validation";
import {
  requireKycUser,
} from "@/lib/kyc/server";

export const metadata: Metadata = {
  title: "Account Details | Novera Bank",
  description:
    "View your Novera Bank account details, balances and banking information.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type AccountDetailsPageProps = Readonly<{
  params: Promise<{
    accountId: string;
  }>;
}>;

function DetailItem({
  label,
  value,
}: Readonly<{
  label: string;
  value: string | null;
}>) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-all text-sm font-semibold text-slate-800">
        {value || "Not available"}
      </p>
    </div>
  );
}

export default async function AccountDetailsPage({
  params,
}: AccountDetailsPageProps) {
  const user = await requireKycUser();
  const resolvedParams = await params;

  const parsedAccountId = accountIdSchema.safeParse(
    resolvedParams.accountId,
  );

  if (!parsedAccountId.success) {
    notFound();
  }

  const record = await getCustomerAccountByPublicId({
    userId: user.id,
    accountId: parsedAccountId.data,
  });

  if (!record) {
    notFound();
  }

  const [account] = serializeAccountList([record]);

  if (!account) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-28">
      <section className="bg-[radial-gradient(circle_at_top_right,_rgba(79,70,229,0.28),_transparent_36%),linear-gradient(180deg,#020617_0%,#071228_100%)] px-5 pb-8 pt-5 text-white">
        <Link
          href="/accounts"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft
            className="size-4"
            aria-hidden="true"
          />
          Back to accounts
        </Link>

        <div className="mt-5 flex items-start gap-4">
          <div
            className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${account.iconBackgroundClassName}`}
          >
            <Landmark
              className="size-6"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">
                {account.displayName}
              </h1>
              <AccountTypeBadge kind={account.kind} />
            </div>

            <p className="mt-2 text-sm text-white/65">
              {account.formattedAvailableBalance} available
            </p>
          </div>
        </div>
      </section>

      <section className="-mt-4 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <div className="grid gap-3 sm:grid-cols-3">
          <Link
            href={`/transfers?accountId=${encodeURIComponent(account.publicId)}`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
          >
            <Send className="size-4" aria-hidden="true" />
            Transfer
          </Link>

          <Link
            href={`/add-money?accountId=${encodeURIComponent(account.publicId)}`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            <WalletCards className="size-4" aria-hidden="true" />
            Add Money
          </Link>

          <Link
            href={`/cards?accountId=${encodeURIComponent(account.publicId)}`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            <CreditCard className="size-4" aria-hidden="true" />
            Cards
          </Link>
        </div>

        <div className="mt-7 grid gap-4 lg:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-950">
              Account information
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <DetailItem label="Account status" value={account.status} />
              <DetailItem label="Currency" value={account.currency} />
              <DetailItem label="Account number" value={account.accountNumber} />
              <DetailItem label="BIC" value={account.bic} />
              <DetailItem label="Bank code" value={account.bankCode} />
              <DetailItem label="Country" value={account.countryCode} />
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-950">
              IBAN
            </h2>

            <div className="mt-4 rounded-2xl bg-slate-950 p-4 text-white">
              <p className="break-all text-sm font-semibold tracking-[0.08em]">
                {account.iban ?? "Not available"}
              </p>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-500">
              Use this IBAN only for transfers intended for this Novera account.
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm text-slate-600">
              <LockKeyhole className="size-4" aria-hidden="true" />
              Your account information is protected.
            </div>
          </section>
        </div>

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-950">
            Balances
          </h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <DetailItem
              label="Available balance"
              value={account.formattedAvailableBalance}
            />
            <DetailItem
              label="Current balance"
              value={`${account.currentBalance} ${account.currency}`}
            />
            <DetailItem
              label="Blocked funds"
              value={`${account.reservedBalance} ${account.currency}`}
            />
          </div>
        </section>
      </section>
    </main>
  );
}
