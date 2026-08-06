function SummaryCardSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="h-4 w-24 rounded-full bg-slate-200" />
          <div className="mt-4 h-8 w-36 rounded-xl bg-slate-200" />
          <div className="mt-3 h-3 w-44 max-w-full rounded-full bg-slate-100" />
        </div>

        <div className="h-11 w-11 shrink-0 rounded-2xl bg-slate-200" />
      </div>
    </div>
  );
}

export default function AnalyticsLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading analytics"
      className="min-h-full bg-slate-50 px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-10"
    >
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <header className="animate-pulse">
          <div className="h-4 w-32 rounded-full bg-violet-200" />
          <div className="mt-3 h-9 w-48 rounded-xl bg-slate-200" />
          <div className="mt-3 h-4 w-full max-w-lg rounded-full bg-slate-200" />
        </header>

        <section
          aria-label="Loading analytics summary"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {Array.from({ length: 7 }).map((_, index) => (
            <SummaryCardSkeleton key={index} />
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr]">
          <div className="animate-pulse rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="h-5 w-40 rounded-full bg-slate-200" />
            <div className="mt-3 h-4 w-64 max-w-full rounded-full bg-slate-100" />
            <div className="mt-6 min-h-72 rounded-2xl bg-slate-100" />
          </div>

          <div className="animate-pulse rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="h-5 w-44 rounded-full bg-slate-200" />
            <div className="mt-3 h-4 w-52 rounded-full bg-slate-100" />

            <div className="mt-6 space-y-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3"
                >
                  <div className="h-10 w-10 shrink-0 rounded-2xl bg-slate-200" />

                  <div className="min-w-0 flex-1">
                    <div className="h-4 w-32 rounded-full bg-slate-200" />
                    <div className="mt-2 h-3 w-24 rounded-full bg-slate-100" />
                  </div>

                  <div className="h-4 w-20 rounded-full bg-slate-200" />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
