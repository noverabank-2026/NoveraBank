import Link from "next/link";
import {
  ArrowRight,
  BadgeHelp,
  CreditCard,
  Landmark,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  UserRound,
  WalletCards,
} from "lucide-react";
import type {
  LucideIcon,
} from "lucide-react";

import type {
  SupportCategoryCode,
} from "@/lib/support/types";

type HelpCategoryCardProps = {
  code: SupportCategoryCode;
  title: string;
  description: string;
  href: string;
  articleCount?: number;
};

const categoryIcons: Partial<
  Record<SupportCategoryCode, LucideIcon>
> = {
  ACCOUNTS: Landmark,
  CARDS: CreditCard,
  TRANSFERS: RefreshCw,
  LOANS: WalletCards,
  SECURITY: LockKeyhole,
  DEPOSITS: Landmark,
  WITHDRAWALS: WalletCards,
  PROFILE: UserRound,
  KYC: ShieldCheck,
  SETTINGS: BadgeHelp,
  OTHER: BadgeHelp,
};

export default function HelpCategoryCard({
  code,
  title,
  description,
  href,
  articleCount,
}: HelpCategoryCardProps) {
  const Icon = categoryIcons[code] ?? BadgeHelp;

  return (
    <Link
      href={href}
      className="group flex min-h-40 flex-col rounded-[22px] border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <ArrowRight
          className="size-5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600"
          aria-hidden="true"
        />
      </div>

      <div className="mt-5">
        <h3 className="text-base font-bold text-slate-950">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {description}
        </p>
      </div>

      {typeof articleCount === "number" ? (
        <p className="mt-auto pt-4 text-xs font-semibold text-slate-400">
          {articleCount} article
          {articleCount === 1 ? "" : "s"}
        </p>
      ) : null}
    </Link>
  );
}
