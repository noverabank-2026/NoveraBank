import {
  FileQuestion,
} from "lucide-react";

import HelpArticleCard from "@/components/support/help-center/help-article-card";
import type {
  SupportTopicDto,
} from "@/lib/support/types";

type HelpArticleListProps = {
  articles: SupportTopicDto[];
  title?: string;
  description?: string;
  emptyMessage?: string;
};

export default function HelpArticleList({
  articles,
  title = "Help articles",
  description,
  emptyMessage = "No help articles match your search.",
}: HelpArticleListProps) {
  return (
    <section aria-labelledby="help-article-list-title">
      <div className="mb-4">
        <h2
          id="help-article-list-title"
          className="text-lg font-bold text-slate-950"
        >
          {title}
        </h2>

        {description ? (
          <p className="mt-1 text-sm text-slate-500">
            {description}
          </p>
        ) : null}
      </div>

      {articles.length > 0 ? (
        <div className="space-y-3">
          {articles.map((article) => (
            <HelpArticleCard
              key={article.id}
              article={article}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[22px] border border-dashed border-slate-300 bg-white p-8 text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <FileQuestion
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <p className="mt-4 text-sm font-semibold text-slate-700">
            {emptyMessage}
          </p>
        </div>
      )}
    </section>
  );
}
