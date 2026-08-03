import {
  ArrowRight,
  Headphones,
  MessageCircleQuestion,
} from "lucide-react";
import Link from "next/link";

type SupportBannerProps = {
  title?: string;
  description?: string;
  href?: string;
  buttonLabel?: string;
};

export default function SupportBanner({
  title = "Need help choosing?",
  description =
    "Our loan support team can help you understand the available options.",
  href = "/loans/support",
  buttonLabel = "Contact Us",
}: SupportBannerProps) {
  return (
    <section className="overflow-hidden rounded-[26px] border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-sm">
          <MessageCircleQuestion
            className="size-6"
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="text-base font-black text-slate-950">
            {title}
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            {description}
          </p>
        </div>
      </div>

      <Link
        href={href}
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-violet-200 bg-white px-4 text-sm font-black text-violet-700 transition hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
      >
        <Headphones
          className="size-4"
          aria-hidden="true"
        />
        {buttonLabel}
        <ArrowRight
          className="size-4"
          aria-hidden="true"
        />
      </Link>
    </section>
  );
}
