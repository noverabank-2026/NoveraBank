import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
} from "lucide-react";

import type {
  SupportTopicDto,
} from "@/lib/support/types";

type HelpArticleCardProps = {
  article: SupportTopicDto;
};

export default function HelpArticleCard({
  article,
}: HelpArticleCardProps) {
  return (
    <Link
      href={article.href}
      className="group flex items-start gap-4 rounded-[20px] border border-slate-200 bg-white p-4 shadow-sm transition hover:border-violet-200 hover:bg-violet-50/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-violet-100 group-hover:text-violet-700">
        <BookOpen className="size-4" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold leading-6 text-slate-950">
          {article.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500">
          {article.summary}
        </p>
      </div>

      <ArrowRight
        className="mt-2 size-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600"
        aria-hidden="true"
      />
    </Link>
  );
}
