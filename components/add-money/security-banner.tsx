import {
  ShieldCheck,
} from "lucide-react";

export default function SecurityBanner() {
  return (
    <aside className="rounded-[22px] bg-violet-50 p-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white text-violet-700">
          <ShieldCheck
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <div>
          <h3 className="text-sm font-black text-slate-950">
            Secure Deposit
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Your balance is credited only after payment verification.
          </p>
        </div>
      </div>
    </aside>
  );
}
