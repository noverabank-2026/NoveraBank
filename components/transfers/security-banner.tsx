import { LockKeyhole, ShieldCheck } from "lucide-react";

export default function SecurityBanner() {
  return (
    <section className="flex items-center gap-3 rounded-3xl border border-emerald-100 bg-emerald-50 p-4">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
        <ShieldCheck className="size-6" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold text-slate-950">
          Secure &amp; Instant Transfer
        </h3>
        <p className="mt-1 text-xs leading-5 text-slate-600">
          Your money will be sent instantly and securely.
        </p>
      </div>

      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
        <LockKeyhole className="size-5" aria-hidden="true" />
      </span>
    </section>
  );
}
