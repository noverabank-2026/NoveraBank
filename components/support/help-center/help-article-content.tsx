import Link from "next/link";
import {
  ArrowLeft,
  Clock3,
  Mail,
  Phone,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";

import {
  SUPPORT_EMAIL,
  SUPPORT_PHONE_CA,
  SUPPORT_PHONE_UK,
} from "@/lib/support/constants";
import type {
  SupportCategoryCode,
} from "@/lib/support/types";

export type HelpArticleContentData = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: SupportCategoryCode;
  content: string;
  updatedAt: string;
  estimatedReadMinutes?: number;
};

type HelpArticleContentProps = {
  article: HelpArticleContentData;
  backHref?: string;
  onHelpful?: (helpful: boolean) => void;
};

function formatUpdatedAt(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
  }).format(date);
}

export default function HelpArticleContent({
  article,
  backHref = "/support/help-center",
  onHelpful,
}: HelpArticleContentProps) {
  return (
    <article className="overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5 sm:p-7">
        <Link
          href={backHref}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl px-1 text-sm font-semibold text-slate-600 transition hover:text-violet-700"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Help Center
        </Link>

        <div className="mt-5">
          <span className="inline-flex rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
            {article.category}
          </span>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {article.title}
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
            {article.summary}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400">
            <span>
              Updated {formatUpdatedAt(article.updatedAt)}
            </span>

            {article.estimatedReadMinutes ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="size-3.5" aria-hidden="true" />
                {article.estimatedReadMinutes} min read
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700 sm:text-base">
          {article.content}
        </div>

        <div className="mt-8 rounded-[20px] border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>

            <div>
              <h2 className="font-bold text-slate-950">
                Still need help?
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                Contact Novera Support securely. We will never ask
                for your password, PIN or verification code.
              </p>

              <div className="mt-4 flex flex-col gap-2 text-sm sm:flex-row sm:flex-wrap">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-3 font-semibold text-slate-700 shadow-sm transition hover:text-violet-700"
                >
                  <Mail className="size-4" aria-hidden="true" />
                  {SUPPORT_EMAIL}
                </a>

                <a
                  href={`tel:${SUPPORT_PHONE_UK}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-3 font-semibold text-slate-700 shadow-sm transition hover:text-violet-700"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  +44 7520 653956
                </a>

                <a
                  href={`tel:${SUPPORT_PHONE_CA}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-3 font-semibold text-slate-700 shadow-sm transition hover:text-violet-700"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  +1 226 828 2296
                </a>
              </div>
            </div>
          </div>
        </div>

        {onHelpful ? (
          <div className="mt-8 border-t border-slate-100 pt-6">
            <p className="text-sm font-semibold text-slate-800">
              Was this article helpful?
            </p>

            <div className="mt-3 flex gap-3">
              <button
                type="button"
                onClick={() => onHelpful(true)}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
              >
                <ThumbsUp className="size-4" aria-hidden="true" />
                Yes
              </button>

              <button
                type="button"
                onClick={() => onHelpful(false)}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <ThumbsDown className="size-4" aria-hidden="true" />
                No
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}
