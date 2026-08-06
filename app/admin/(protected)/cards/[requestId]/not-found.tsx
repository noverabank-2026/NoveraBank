import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
} from "lucide-react";

export default function CardRequestNotFound() {
  return (
    <main className="flex min-h-[70vh] w-full items-center justify-center px-4 py-10 sm:px-6">
      <section className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-center shadow-2xl shadow-black/10 sm:p-8">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
          <CreditCard
            aria-hidden="true"
            className="size-7"
          />
        </div>

        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-white">
          Card request not found
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          This physical card request does not exist,
          has been removed, or the supplied request
          identifier is invalid.
        </p>

        <Link
          href="/admin/cards"
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-4"
          />

          Back to Card Requests
        </Link>
      </section>
    </main>
  );
}