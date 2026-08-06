function SkeletonBlock({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-white/10 ${className}`}
    />
  );
}

export default function AdminCardsLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading physical card requests"
      className="min-h-full w-full px-4 py-5 sm:px-6 lg:px-8"
    >
      <div className="mx-auto flex w-full max-w-none flex-col gap-6">
        <section className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-3">
            <SkeletonBlock className="h-8 w-64" />
            <SkeletonBlock className="h-4 w-96 max-w-full" />
          </div>

          <SkeletonBlock className="h-11 w-44" />
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({
            length: 4,
          }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-3">
                  <SkeletonBlock className="h-4 w-28" />
                  <SkeletonBlock className="h-8 w-20" />
                </div>

                <SkeletonBlock className="size-11 rounded-xl" />
              </div>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <SkeletonBlock className="h-11 w-full" />
            <SkeletonBlock className="h-11 w-full" />
            <SkeletonBlock className="h-11 w-full" />
            <SkeletonBlock className="h-11 w-full" />
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
          <div className="border-b border-white/10 px-5 py-4">
            <SkeletonBlock className="h-5 w-48" />
          </div>

          <div className="divide-y divide-white/10">
            {Array.from({
              length: 7,
            }).map((_, index) => (
              <div
                key={index}
                className="grid gap-4 px-5 py-5 md:grid-cols-[2fr_1.4fr_1fr_1fr_auto] md:items-center"
              >
                <div className="flex items-center gap-3">
                  <SkeletonBlock className="size-11 rounded-full" />

                  <div className="min-w-0 flex-1 space-y-2">
                    <SkeletonBlock className="h-4 w-40 max-w-full" />
                    <SkeletonBlock className="h-3 w-52 max-w-full" />
                  </div>
                </div>

                <div className="space-y-2">
                  <SkeletonBlock className="h-4 w-32" />
                  <SkeletonBlock className="h-3 w-24" />
                </div>

                <SkeletonBlock className="h-7 w-24 rounded-full" />
                <SkeletonBlock className="h-7 w-28 rounded-full" />
                <SkeletonBlock className="h-9 w-9 rounded-lg" />
              </div>
            ))}
          </div>
        </section>
      </div>

      <span className="sr-only">
        Loading physical card requests...
      </span>
    </main>
  );
}