"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
} from "lucide-react";
import {
  useMemo,
  useState,
} from "react";

import HelpArticleList from "@/components/support/help-center/help-article-list";
import HelpCategoryGrid from "@/components/support/help-center/help-category-grid";
import HelpCenterSearch from "@/components/support/help-center/help-center-search";
import type {
  HelpCategoryItem,
} from "@/components/support/help-center/help-category-grid";
import type {
  SupportTopicDto,
} from "@/lib/support/types";

/**
 * The current Prisma schema has no HelpArticle model.
 * The Help Center therefore renders its structure with empty article
 * data and does not query an undefined Prisma model.
 */
const categories: HelpCategoryItem[] = [];

const articles: SupportTopicDto[] = [];

export default function HelpCenterPage() {
  const [query, setQuery] = useState("");

  const filteredArticles = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return articles;
    }

    return articles.filter((article) =>
      [
        article.title,
        article.summary,
        article.category,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [query]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <header className="flex items-center gap-3">
          <Link
            href="/support"
            aria-label="Back to Support"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft
              className="size-5"
              aria-hidden="true"
            />
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
              Novera Support
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              Help Center
            </h1>
          </div>
        </header>

        <section className="mt-6 rounded-[24px] border border-violet-100 bg-gradient-to-br from-violet-50 to-blue-50 p-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-sm">
              <BookOpen
                className="size-5"
                aria-hidden="true"
              />
            </span>

            <div>
              <h2 className="font-bold text-slate-950">
                Find an answer
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Search guides and support articles.
              </p>
            </div>
          </div>

          <div className="mt-5">
            <HelpCenterSearch
              value={query}
              onChange={setQuery}
            />
          </div>
        </section>

        <section className="mt-7">
          <h2 className="text-lg font-bold text-slate-950">
            Categories
          </h2>

          <div className="mt-4">
            <HelpCategoryGrid
              categories={categories}
              emptyMessage="Help Center categories will appear here when the HelpArticle models are added."
            />
          </div>
        </section>

        <section className="mt-7">
          <HelpArticleList
            articles={filteredArticles}
            title="Articles"
            emptyMessage="No Help Center articles are available yet."
          />
        </section>
      </div>
    </main>
  );
}
