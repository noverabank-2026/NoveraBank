import Link from "next/link";
import {
  ArrowLeft,
  FileQuestion,
} from "lucide-react";

type HelpArticlePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

/**
 * The current Prisma schema has no HelpArticle model.
 * The route is kept ready without inventing article storage.
 */
export default async function HelpArticlePage({
  params,
}: HelpArticlePageProps) {
  const { slug } = await params;

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          href="/support/help-center"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft
            className="size-4"
            aria-hidden="true"
          />
          Back to Help Center
        </Link>

        <section className="mt-6 rounded-[24px] border border-slate-200 bg-white p-7 text-center shadow-sm">
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-[20px] bg-slate-100 text-slate-500">
            <FileQuestion
              className="size-6"
              aria-hidden="true"
            />
          </span>

          <h1 className="mt-5 text-xl font-bold text-slate-950">
            Article unavailable
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            The article &quot;{slug}&quot; is not available because
            the current Prisma schema does not contain a HelpArticle
            model.
          </p>
        </section>
      </div>
    </main>
  );
}
