import {
  BriefcaseBusiness,
  CalendarDays,
  CircleDollarSign,
  UserRound,
} from "lucide-react";

import BalanceRequirementBanner from "@/components/loans/apply/balance-requirement-banner";
import type {
  LoanApplicationInput,
} from "@/types/loan-application";
import type {
  LoanProductDefinition,
} from "@/types/loan-product";
import type {
  LoanQuote,
} from "@/types/loan-quote";

type ReviewCardProps = {
  product: LoanProductDefinition;
  application: LoanApplicationInput;
  quote: LoanQuote;
  customerName?: string | null;
};

function formatMoney(
  amount: number,
  currency: string,
): string {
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

function formatEmploymentStatus(
  value: string | null | undefined,
): string {
  if (!value) {
    return "Not provided";
  }

  return value
    .toLowerCase()
    .split("_")
    .map(
      (part) =>
        part.charAt(0).toUpperCase() +
        part.slice(1),
    )
    .join(" ");
}

export default function ReviewCard({
  product,
  application,
  quote,
  customerName = null,
}: ReviewCardProps) {
  const items = [
    {
      label: "Requested amount",
      value: formatMoney(
        application.requestedAmount,
        application.currency,
      ),
      icon: CircleDollarSign,
    },
    {
      label: "Loan term",
      value: `${application.requestedTermMonths} months`,
      icon: CalendarDays,
    },
    {
      label: "Employment status",
      value: formatEmploymentStatus(
        application.employmentStatus,
      ),
      icon: BriefcaseBusiness,
    },
    {
      label: "Applicant",
      value:
        customerName?.trim() ||
        "Current Novera customer",
      icon: UserRound,
    },
  ];

  return (
    <section
      aria-labelledby="loan-review-title"
      className="space-y-4"
    >
      <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-700">
            Selected product
          </p>

          <h2
            id="loan-review-title"
            className="mt-2 text-xl font-black text-slate-950"
          >
            {product.name}
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl bg-slate-50 p-4"
              >
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <Icon
                    className="size-4"
                    aria-hidden="true"
                  />
                </span>

                <p className="mt-3 text-xs font-semibold text-slate-500">
                  {item.label}
                </p>

                <p className="mt-1 text-sm font-black text-slate-950">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-5 rounded-2xl border border-violet-100 bg-violet-50 p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-violet-700">
              Estimated monthly payment
            </span>

            <span className="text-base font-black text-violet-950">
              {formatMoney(
                quote.monthlyPayment,
                quote.currency,
              )}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-violet-700">
              Indicative rate
            </span>

            <span className="text-base font-black text-violet-950">
              {quote.annualInterestRate.toFixed(
                2,
              )}
              %
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-violet-700">
              Estimated total repayment
            </span>

            <span className="text-base font-black text-violet-950">
              {formatMoney(
                quote.totalRepayment,
                quote.currency,
              )}
            </span>
          </div>
        </div>
      </div>

      <BalanceRequirementBanner
        requestedAmount={
          application.requestedAmount
        }
        currency={application.currency}
        rate={
          product.balanceRequirementRate
        }
        message={
          product.balanceRequirementMessage
        }
      />
    </section>
  );
}
