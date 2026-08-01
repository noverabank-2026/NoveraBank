import {
  CheckCircle2,
  PackageSearch,
} from "lucide-react";
import Link from "next/link";

type PhysicalCardOrderSuccessProps = Readonly<{
  reference: string;
  cardName: string;
  estimatedDelivery: string;
  trackingHref: string;
}>;

export default function PhysicalCardOrderSuccess({
  reference,
  cardName,
  estimatedDelivery,
  trackingHref,
}: PhysicalCardOrderSuccessProps) {
  return (
    <section className="mx-auto w-full max-w-md rounded-[30px] border border-slate-200 bg-white p-6 text-center shadow-xl">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2
          className="size-8"
          aria-hidden="true"
        />
      </div>

      <h1 className="mt-5 text-2xl font-bold text-slate-950">
        Card request submitted
      </h1>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Your request for a {cardName} has been received and is now under review.
      </p>

      <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
          Reference
        </p>

        <p className="mt-1 break-all text-sm font-bold text-slate-950">
          {reference}
        </p>

        <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-400">
          Estimated delivery
        </p>

        <p className="mt-1 text-sm font-semibold text-slate-700">
          {estimatedDelivery}
        </p>
      </div>

      <Link
        href={trackingHref}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 text-sm font-bold text-white"
      >
        <PackageSearch
          className="size-4"
          aria-hidden="true"
        />
        Track card request
      </Link>

      <Link
        href="/cards"
        className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700"
      >
        Back to Cards
      </Link>
    </section>
  );
}
