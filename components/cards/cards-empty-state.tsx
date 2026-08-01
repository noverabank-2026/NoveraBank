import {
  CreditCard,
  Plus,
} from "lucide-react";
import Link from "next/link";

export default function CardsEmptyState() {
  return (
    <section className="rounded-[30px] border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-violet-50 text-violet-600">
        <CreditCard
          className="size-8"
          aria-hidden="true"
        />
      </div>

      <h2 className="mt-5 text-xl font-bold text-slate-950">
        No cards yet
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
        Create a virtual card or request a physical Novera card to start making secure payments.
      </p>

      <Link
        href="/cards/add"
        className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 text-sm font-bold text-white"
      >
        <Plus
          className="size-4"
          aria-hidden="true"
        />
        Add Card
      </Link>
    </section>
  );
}
