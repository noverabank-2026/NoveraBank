import {
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

type PaymentSettingsHeaderProps = {
  title?: string;
  description?: string;
  backHref?: string;
};

export default function PaymentSettingsHeader({
  title = "Payment Settings",
  description = "Manage the active bank transfer and USDT TRC20 deposit instructions.",
  backHref = "/admin",
}: PaymentSettingsHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex items-start gap-3">
        <Link
          href={backHref}
          aria-label="Back to admin"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          <ArrowLeft
            className="size-5"
            aria-hidden="true"
          />
        </Link>

        <div>
          <h1 className="text-xl font-black text-slate-950">
            {title}
          </h1>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="inline-flex w-fit items-center gap-2 rounded-2xl bg-violet-50 px-3 py-2 text-xs font-black text-violet-700">
        <ShieldCheck
          className="size-4"
          aria-hidden="true"
        />
        Super Admin Only
      </div>
    </header>
  );
}
