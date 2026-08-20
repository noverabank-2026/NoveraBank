import {
  LoaderCircle,
} from "lucide-react";

function SummarySkeleton() {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
      {Array.from({ length: 5 }).map(
        (_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white shadow-sm"
          />
        ),
      )}
    </div>
  );
}

function TableSkeleton() {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 bg-slate-50 px-4 py-4">
        <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
      </div>

      <div className="divide-y divide-slate-100">
        {Array.from({ length: 7 }).map(
          (_, index) => (
            <div
              key={index}
              className="grid min-h-20 grid-cols-[1.1fr_1.3fr_1fr_.8fr_.7fr_.8fr] items-center gap-4 px-4"
            >
              {Array.from({
                length: 6,
              }).map(
                (
                  __,
                  cellIndex,
                ) => (
                  <div
                    key={cellIndex}
                    className={[
                      "animate-pulse rounded bg-slate-100",
                      cellIndex === 0
                        ? "h-4 w-28"
                        : "h-4 w-full",
                    ].join(" ")}
                  />
                ),
              )}
            </div>
          ),
        )}
      </div>
    </section>
  );
}

export default function DepositsLoading() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="min-h-full bg-slate-50"
    >
      <header className="border-b border-slate-200 bg-white px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
            <LoaderCircle
              aria-hidden="true"
              className="size-5 animate-spin"
            />
          </span>

          <div className="min-w-0 flex-1">
            <div className="h-7 w-64 animate-pulse rounded bg-slate-200" />
            <div className="mt-2 h-4 w-full max-w-xl animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      </header>

      <div className="space-y-4 p-4 sm:p-5 lg:p-6">
        <SummarySkeleton />

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />

          <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(260px,1fr)_220px_220px_auto]">
            <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
          </div>
        </section>

        <TableSkeleton />

        <div className="flex items-center justify-center gap-3 py-2 text-sm font-semibold text-slate-500">
          <LoaderCircle
            aria-hidden="true"
            className="size-4 animate-spin text-violet-700"
          />
          Loading deposit verification workspace…
        </div>
      </div>
    </main>
  );
}
