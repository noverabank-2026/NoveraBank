import Link from "next/link";
import { CheckCircle2, FileText, Home } from "lucide-react";

type SuccessCardProps = {
  reference: string;
};

export default function SuccessCard({
  reference,
}: SuccessCardProps) {
  return (
    <section className="w-full rounded-[28px] border border-slate-200 bg-white p-7 text-center shadow-xl shadow-slate-200/50">
      <span className="mx-auto inline-flex size-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 className="size-11" />
      </span>

      <h1 className="mt-6 text-2xl font-bold tracking-tight">
        Withdrawal submitted
      </h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        Your withdrawal request was received successfully and is
        now being processed.
      </p>

      <div className="mt-7 rounded-2xl bg-slate-50 p-5 text-left">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Reference
        </p>
        <p className="mt-1 break-all font-mono text-sm font-bold">
          {reference}
        </p>
      </div>

      <div className="mt-7 grid gap-3">
        <Link
          href="/withdraw/history"
          className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 font-bold text-white"
        >
          <FileText className="size-5" />
          View withdrawal history
        </Link>

        <Link
          href="/dashboard"
          className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl border border-slate-200 px-5 font-semibold text-slate-700"
        >
          <Home className="size-5" />
          Back to dashboard
        </Link>
      </div>
    </section>
  );
}
