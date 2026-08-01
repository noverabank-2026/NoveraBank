import { LockKeyhole } from "lucide-react";

export default function SecurityBanner() {
  return (
    <section className="flex items-start gap-4 rounded-2xl bg-violet-50 p-5">
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
        <LockKeyhole className="size-6" aria-hidden="true" />
      </span>
      <div>
        <h2 className="font-bold text-slate-950">
          Secure Withdrawal
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Your money is safe with us. All withdrawals are
          processed securely.
        </p>
      </div>
    </section>
  );
}
