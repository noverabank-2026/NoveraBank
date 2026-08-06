import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  Headphones,
} from "lucide-react";

type SupportContactSuccessProps = {
  ticketId: string;
  ticketNumber: string;
  message?: string;
  onCreateAnother?: () => void;
};

export default function SupportContactSuccess({
  ticketId,
  ticketNumber,
  message = "Your support request has been submitted successfully.",
  onCreateAnother,
}: SupportContactSuccessProps) {
  return (
    <section className="rounded-[26px] border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-8">
      <span className="mx-auto inline-flex size-16 items-center justify-center rounded-[22px] bg-emerald-50 text-emerald-600">
        <CheckCircle2
          className="size-8"
          aria-hidden="true"
        />
      </span>

      <h2 className="mt-5 text-xl font-bold text-slate-950">
        Request submitted
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {message}
      </p>

      <div className="mx-auto mt-5 max-w-sm rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
          Ticket number
        </p>
        <p className="mt-2 font-mono text-base font-bold text-slate-900">
          {ticketNumber}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href={`/support/tickets/${ticketId}`}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700"
        >
          <Headphones
            className="size-4"
            aria-hidden="true"
          />
          View request
          <ChevronRight
            className="size-4"
            aria-hidden="true"
          />
        </Link>

        {onCreateAnother ? (
          <button
            type="button"
            onClick={onCreateAnother}
            className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Create another request
          </button>
        ) : null}
      </div>
    </section>
  );
}
