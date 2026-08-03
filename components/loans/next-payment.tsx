import {
  CalendarClock,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import Link from "next/link";

type NextPaymentProps = {
  installmentAmount: number;
  currency: string;
  nextPaymentDate: string | null;
  loanId?: string | null;
  paymentHref?: string;
  label?: string;
  compact?: boolean;
};

function normalizeAmount(
  value: number,
): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, value);
}

function formatMoney(
  amount: number,
  currency: string,
): string {
  const normalizedCurrency =
    currency.trim().toUpperCase() || "EUR";

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: normalizedCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${normalizedCurrency}`;
  }
}

function parsePaymentDate(
  value: string | null,
): Date | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : date;
}

function formatDate(
  date: Date | null,
): string {
  if (!date) {
    return "No payment scheduled";
  }

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}

function getDaysUntilPayment(
  date: Date | null,
): number | null {
  if (!date) {
    return null;
  }

  const now = new Date();

  const todayUtc = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const paymentUtc = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  return Math.ceil(
    (paymentUtc - todayUtc) /
      86_400_000,
  );
}

function getTimingMessage(
  daysUntilPayment: number | null,
): string {
  if (daysUntilPayment === null) {
    return "There is currently no upcoming payment.";
  }

  if (daysUntilPayment < 0) {
    const overdueDays = Math.abs(
      daysUntilPayment,
    );

    return overdueDays === 1
      ? "Payment was due 1 day ago."
      : `Payment was due ${overdueDays} days ago.`;
  }

  if (daysUntilPayment === 0) {
    return "Payment is due today.";
  }

  if (daysUntilPayment === 1) {
    return "Payment is due tomorrow.";
  }

  return `Payment is due in ${daysUntilPayment} days.`;
}

export default function NextPayment({
  installmentAmount,
  currency,
  nextPaymentDate,
  loanId = null,
  paymentHref,
  label = "Next payment",
  compact = false,
}: NextPaymentProps) {
  const normalizedAmount =
    normalizeAmount(installmentAmount);

  const paymentDate =
    parsePaymentDate(nextPaymentDate);

  const daysUntilPayment =
    getDaysUntilPayment(paymentDate);

  const hasScheduledPayment =
    paymentDate !== null;

  const resolvedPaymentHref =
    paymentHref ||
    (loanId
      ? `/loans/payment?loanId=${encodeURIComponent(
          loanId,
        )}`
      : "/loans/payment");

  const StatusIcon =
    hasScheduledPayment
      ? daysUntilPayment !== null &&
        daysUntilPayment < 0
        ? Clock3
        : CalendarClock
      : CheckCircle2;

  return (
    <section
      aria-labelledby="next-payment-title"
      className={[
        "rounded-[24px] border border-slate-200 bg-white shadow-sm",
        compact ? "p-4" : "p-5",
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <span
          className={[
            "inline-flex size-11 shrink-0 items-center justify-center rounded-2xl",
            hasScheduledPayment
              ? daysUntilPayment !== null &&
                daysUntilPayment < 0
                ? "bg-red-50 text-red-700"
                : "bg-amber-50 text-amber-700"
              : "bg-emerald-50 text-emerald-700",
          ].join(" ")}
        >
          <StatusIcon
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <p
            id="next-payment-title"
            className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500"
          >
            {label}
          </p>

          <p
            className={[
              "mt-2 truncate font-black tracking-tight text-slate-950",
              compact
                ? "text-2xl"
                : "text-3xl",
            ].join(" ")}
          >
            {hasScheduledPayment
              ? formatMoney(
                  normalizedAmount,
                  currency,
                )
              : "No payment due"}
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-600">
            {formatDate(paymentDate)}
          </p>
        </div>
      </div>

      <div
        className={[
          "mt-5 rounded-2xl p-4",
          hasScheduledPayment
            ? daysUntilPayment !== null &&
              daysUntilPayment < 0
              ? "bg-red-50"
              : "bg-amber-50"
            : "bg-emerald-50",
        ].join(" ")}
      >
        <p
          className={[
            "text-sm font-bold",
            hasScheduledPayment
              ? daysUntilPayment !== null &&
                daysUntilPayment < 0
                ? "text-red-800"
                : "text-amber-800"
              : "text-emerald-800",
          ].join(" ")}
        >
          {getTimingMessage(
            daysUntilPayment,
          )}
        </p>

        <p
          className={[
            "mt-1 text-xs leading-5",
            hasScheduledPayment
              ? daysUntilPayment !== null &&
                daysUntilPayment < 0
                ? "text-red-700"
                : "text-amber-700"
              : "text-emerald-700",
          ].join(" ")}
        >
          Payment information is based on the current loan record.
        </p>
      </div>

      {hasScheduledPayment ? (
        <Link
          href={resolvedPaymentHref}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-2xl bg-violet-600 px-4 text-sm font-black text-white transition hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
        >
          Make a Payment
        </Link>
      ) : null}
    </section>
  );
}
