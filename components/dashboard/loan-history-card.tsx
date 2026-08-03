import {
  BadgeCheck,
  Banknote,
  CalendarClock,
  CircleAlert,
  FileText,
  Landmark,
  ReceiptText,
  XCircle,
} from "lucide-react";

import type {
  LoanHistoryEvent,
} from "@/types/loan-history";

type LoanHistoryCardProps = {
  event: LoanHistoryEvent;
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

function formatDate(
  value: string,
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatEventType(
  value: string,
): string {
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

function getEventPresentation(
  type: string,
) {
  switch (type) {
    case "APPLICATION_CREATED":
    case "APPLICATION_SUBMITTED":
      return {
        icon: FileText,
        iconClass:
          "bg-violet-50 text-violet-700",
      };

    case "APPLICATION_STATUS_CHANGED":
      return {
        icon: CircleAlert,
        iconClass:
          "bg-amber-50 text-amber-700",
      };

    case "LOAN_CREATED":
      return {
        icon: Landmark,
        iconClass:
          "bg-blue-50 text-blue-700",
      };

    case "LOAN_DISBURSED":
      return {
        icon: Banknote,
        iconClass:
          "bg-emerald-50 text-emerald-700",
      };

    case "PAYMENT_RECORDED":
      return {
        icon: ReceiptText,
        iconClass:
          "bg-emerald-50 text-emerald-700",
      };

    case "INSTALLMENT_STATUS_CHANGED":
      return {
        icon: CalendarClock,
        iconClass:
          "bg-indigo-50 text-indigo-700",
      };

    case "LOAN_REJECTED":
      return {
        icon: XCircle,
        iconClass:
          "bg-red-50 text-red-700",
      };

    default:
      return {
        icon: BadgeCheck,
        iconClass:
          "bg-slate-100 text-slate-700",
      };
  }
}

function getStatus(
  event: LoanHistoryEvent,
): string | null {
  if (event.applicationStatus) {
    return formatEventType(
      event.applicationStatus,
    );
  }

  if (event.loanStatus) {
    return formatEventType(
      event.loanStatus,
    );
  }

  if (event.installmentStatus) {
    return formatEventType(
      event.installmentStatus,
    );
  }

  return null;
}

export default function LoanHistoryCard({
  event,
}: LoanHistoryCardProps) {
  const presentation =
    getEventPresentation(event.type);

  const Icon = presentation.icon;
  const status = getStatus(event);

  return (
    <article className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span
          className={[
            "inline-flex size-11 shrink-0 items-center justify-center rounded-2xl",
            presentation.iconClass,
          ].join(" ")}
        >
          <Icon
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-black text-slate-950">
                {event.title}
              </h3>

              <p className="mt-1 text-xs font-semibold text-slate-400">
                {formatDate(
                  event.occurredAt,
                )}
              </p>
            </div>

            {status ? (
              <span className="inline-flex shrink-0 rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-black text-violet-700 ring-1 ring-inset ring-violet-200">
                {status}
              </span>
            ) : null}
          </div>

          {event.description ? (
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {event.description}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {typeof event.amount ===
              "number" &&
            event.currency ? (
              <p className="text-sm font-black text-slate-950">
                {formatMoney(
                  event.amount,
                  event.currency,
                )}
              </p>
            ) : null}

            {event.reference ? (
              <p className="truncate text-xs font-semibold text-slate-400">
                {event.reference}
              </p>
            ) : null}

            {!event.reference &&
            !event.description ? (
              <p className="text-xs font-semibold text-slate-400">
                {formatEventType(
                  event.type,
                )}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
