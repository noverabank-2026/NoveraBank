import {
  ArrowRight,
  FileSearch,
  PlusCircle,
} from "lucide-react";
import Link from "next/link";

type EmptyStateProps = {
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

export default function EmptyState({
  title = "No loans yet",
  description =
    "Your active loans and submitted applications will appear here.",
  actionHref = "/loans/apply",
  actionLabel = "Apply for a Loan",
  secondaryHref = "/loans/history",
  secondaryLabel = "View Application History",
}: EmptyStateProps) {
  return (
    <section className="rounded-[26px] border border-dashed border-slate-300 bg-white px-5 py-8 text-center shadow-sm">
      <span className="mx-auto inline-flex size-16 items-center justify-center rounded-[22px] bg-violet-50 text-violet-700">
        <FileSearch
          className="size-8"
          aria-hidden="true"
        />
      </span>

      <h2 className="mt-5 text-lg font-black text-slate-950">
        {title}
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {description}
      </p>

      <div className="mt-6 space-y-3">
        <Link
          href={actionHref}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-sm font-black text-white shadow-lg shadow-violet-200 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
        >
          <PlusCircle
            className="size-5"
            aria-hidden="true"
          />
          {actionLabel}
        </Link>

        <Link
          href={secondaryHref}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
        >
          {secondaryLabel}
          <ArrowRight
            className="size-4"
            aria-hidden="true"
          />
        </Link>
      </div>
    </section>
  );
}
