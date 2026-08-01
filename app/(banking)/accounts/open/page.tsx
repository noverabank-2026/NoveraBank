import type { Metadata } from "next";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Landmark,
  PiggyBank,
  WalletCards,
} from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Open an Account | Novera Bank",
  description:
    "Explore additional Novera Bank account options.",
};

const ACCOUNT_TYPES = [
  {
    title: "Current Account",
    description:
      "A flexible everyday account for payments and transfers.",
    icon: Landmark,
    available: false,
  },
  {
    title: "Savings Account",
    description:
      "Keep money separate and prepare for future goals.",
    icon: PiggyBank,
    available: false,
  },
  {
    title: "Business Account",
    description:
      "Manage eligible business banking activity in one place.",
    icon: BriefcaseBusiness,
    available: false,
  },
  {
    title: "Salary Account",
    description:
      "A dedicated account for salary and recurring income.",
    icon: WalletCards,
    available: false,
  },
] as const;

export default function OpenAccountPage() {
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
          Open an Account
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
          Choose the account type that best matches your banking needs.
        </p>
      </section>

      <section className="-mt-4 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <div className="grid gap-4 md:grid-cols-2">
          {ACCOUNT_TYPES.map((accountType) => {
            const Icon = accountType.icon;

            return (
              <article
                key={accountType.title}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex size-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                  <Icon className="size-5" aria-hidden="true" />
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-950">
                  {accountType.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {accountType.description}
                </p>

                <button
                  type="button"
                  disabled
                  className="mt-5 min-h-11 w-full rounded-2xl bg-slate-100 px-4 text-sm font-bold text-slate-400"
                >
                  Coming soon
                </button>
              </article>
            );
          })}
        </div>

        <p className="mt-6 rounded-2xl bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-700">
          Additional account opening is not enabled yet. Your existing Novera
          account remains fully available.
        </p>
      </section>
    </main>
  );
}
