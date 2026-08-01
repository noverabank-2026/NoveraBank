import {
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";

type CardControlSuccessProps = Readonly<{
  title: string;
  description: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}>;

export default function CardControlSuccess({
  title,
  description,
  primaryHref = "/cards",
  primaryLabel = "Back to Cards",
  secondaryHref,
  secondaryLabel,
}: CardControlSuccessProps) {
  return (
    <section className="mx-auto w-full max-w-md rounded-[30px] border border-slate-200 bg-white p-6 text-center shadow-xl">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2
          className="size-8"
          aria-hidden="true"
        />
      </div>

      <h1 className="mt-5 text-2xl font-bold text-slate-950">
        {title}
      </h1>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {description}
      </p>

      <div className="mt-6 space-y-3">
        <Link
          href={primaryHref}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
        >
          {primaryLabel}
        </Link>

        {secondaryHref &&
        secondaryLabel ? (
          <Link
            href={secondaryHref}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            {secondaryLabel}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
