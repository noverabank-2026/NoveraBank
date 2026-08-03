import {
  ArrowRight,
  CalendarDays,
  Car,
  CircleDollarSign,
  Home,
  Percent,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react";
import Link from "next/link";

import LoanProgress from "@/components/loans/loan-progress";
import LoanStatusBadge from "@/components/loans/loan-status-badge";
import type {
  LoanSummary,
} from "@/types/loan";

type LoanCardProps = {
  loan: LoanSummary;
};

function formatMoney(
  amount: number,
  currency: string,
): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(
  value: string | null,
): string {
  if (!value) {
    return "Not scheduled";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not scheduled";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}

function getLoanTypePresentation(
  type: LoanSummary["type"],
) {
  switch (type) {
    case "PERSONAL":
      return {
        label: "Personal Loan",
        icon: UserRound,
        className:
          "from-violet-500 to-purple-700",
      };

    case "HOME":
      return {
        label: "Home Loan",
        icon: Home,
        className:
          "from-fuchsia-500 to-violet-700",
      };

    case "AUTO":
      return {
        label: "Car Loan",
        icon: Car,
        className:
          "from-blue-500 to-indigo-700",
      };

    case "BUSINESS":
      return {
        label: "Business Loan",
        icon: BriefcaseBusiness,
        className:
          "from-emerald-500 to-teal-700",
      };

    default:
      return {
        label: "Credit Line",
        icon: CircleDollarSign,
        className:
          "from-slate-500 to-slate-800",
      };
  }
}

export default function LoanCard({
  loan,
}: LoanCardProps) {
  const presentation =
    getLoanTypePresentation(
      loan.type,
    );

  const Icon = presentation.icon;

  return (
    <article className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm transition hover:border-violet-200 hover:shadow-md">
      <div className="flex items-start gap-3">
        <span
          className={[
            "inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-sm",
            presentation.className,
          ].join(" ")}
        >
          <Icon
            className="size-6"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-base font-black text-slate-950">
                {presentation.label}
              </h3>

              <p className="mt-1 truncate text-xs font-semibold text-slate-400">
                {loan.loanNumber}
              </p>
            </div>

            <LoanStatusBadge
              status={loan.status}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-50 p-3">
          <p className="text-xs font-semibold text-slate-500">
            Outstanding balance
          </p>

          <p className="mt-1 truncate text-base font-black text-slate-950">
            {formatMoney(
              loan.outstandingPrincipal,
              loan.currency,
            )}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-50 p-3">
          <p className="text-xs font-semibold text-slate-500">
            Total borrowed
          </p>

          <p className="mt-1 truncate text-base font-black text-slate-950">
            {formatMoney(
              loan.principalAmount,
              loan.currency,
            )}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="flex items-start gap-2">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
            <Percent
              className="size-4"
              aria-hidden="true"
            />
          </span>

          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500">
              Interest rate
            </p>

            <p className="mt-1 font-black text-slate-950">
              {loan.annualInterestRate.toFixed(
                2,
              )}
              %
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
            <CalendarDays
              className="size-4"
              aria-hidden="true"
            />
          </span>

          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500">
              Next payment
            </p>

            <p className="mt-1 truncate text-sm font-black text-slate-950">
              {formatDate(
                loan.nextPaymentDate,
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <LoanProgress
          value={
            loan.progressPercentage
          }
        />
      </div>

      <Link
        href={`/loans/${encodeURIComponent(
          loan.publicId,
        )}`}
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 px-4 text-sm font-black text-violet-700 transition hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
      >
        View Details
        <ArrowRight
          className="size-4"
          aria-hidden="true"
        />
      </Link>
    </article>
  );
}
