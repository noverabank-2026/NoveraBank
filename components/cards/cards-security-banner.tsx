import {
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

export default function CardsSecurityBanner() {
  return (
    <section className="flex items-center gap-4 rounded-3xl border border-violet-100 bg-violet-50 p-4">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
        <ShieldCheck
          className="size-6"
          aria-hidden="true"
        />
      </span>

      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-bold text-slate-950">
          Your security is our priority
        </h2>

        <p className="mt-1 text-xs leading-5 text-slate-600">
          All Novera cards include advanced fraud protection and continuous monitoring.
        </p>
      </div>

      <Link
        href="/security/cards"
        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-violet-300 bg-white px-4 text-xs font-bold text-violet-700"
      >
        Learn More
      </Link>
    </section>
  );
}
