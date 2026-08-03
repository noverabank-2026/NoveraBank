import { BriefcaseBusiness, Car, Home, UserRound } from "lucide-react";
import type { LoanApplicationView } from "@/types/loan-application";

type LoanApplicationCardProps = {
  application: LoanApplicationView;
};

function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

function formatLoanType(type: LoanApplicationView["type"]): string {
  switch (type) {
    case "PERSONAL":
      return "Personal Loan";
    case "HOME":
      return "Home Loan";
    case "AUTO":
      return "Car Loan";
    case "BUSINESS":
      return "Business Loan";
    case "CREDIT_LINE":
      return "Credit Line";
    default:
      return "Loan";
  }
}

function getLoanIcon(type: LoanApplicationView["type"]) {
  switch (type) {
    case "HOME":
      return Home;
    case "AUTO":
      return Car;
    case "BUSINESS":
      return BriefcaseBusiness;
    default:
      return UserRound;
  }
}

function formatStatus(status: LoanApplicationView["status"]): string {
  return String(status)
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getStatusClasses(status: LoanApplicationView["status"]): string {
  switch (status) {
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "REJECTED":
      return "bg-red-50 text-red-700 ring-red-200";
    case "CANCELLED":
      return "bg-slate-100 text-slate-700 ring-slate-200";
    case "MORE_INFORMATION_REQUIRED":
      return "bg-amber-50 text-amber-700 ring-amber-200";
    case "SUBMITTED":
    case "UNDER_REVIEW":
    default:
      return "bg-violet-50 text-violet-700 ring-violet-200";
  }
}

export default function LoanApplicationCard({
  application,
}: LoanApplicationCardProps) {
  const Icon = getLoanIcon(application.type);

  return (
    <article className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-black text-slate-950">
            {formatLoanType(application.type)}
          </h3>

          <p className="mt-1 text-base font-black text-slate-950">
            {formatMoney(application.requestedAmount, application.currency)}
          </p>
        </div>

        <span
          className={[
            "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-black ring-1 ring-inset",
            getStatusClasses(application.status),
          ].join(" ")}
        >
          {formatStatus(application.status)}
        </span>
      </div>
    </article>
  );
}
