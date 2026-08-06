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

function DetailCardSkeleton() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="size-10 rounded-xl" />
          <SkeletonBlock className="h-5 w-40" />
        </div>

        <SkeletonBlock className="h-8 w-24 rounded-full" />
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {Array.from({
          length: 6,
        }).map((_, index) => (
          <div
            key={index}
            className="space-y-2"
          >
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-5 w-40 max-w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminCardRequestLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading physical card request"
      className="min-h-full w-full px-4 py-5 sm:px-6 lg:px-8"
    >
      <div className="mx-auto flex w-full max-w-none flex-col gap-6">
        <section className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <SkeletonBlock className="size-11 shrink-0 rounded-xl" />

            <div className="min-w-0 space-y-3">
              <SkeletonBlock className="h-8 w-72 max-w-full" />
              <SkeletonBlock className="h-4 w-96 max-w-full" />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <SkeletonBlock className="h-11 w-32" />
            <SkeletonBlock className="h-11 w-32" />
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({
            length: 4,
          }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
            >
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="mt-3 h-6 w-36" />
            </div>
          ))}
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            <DetailCardSkeleton />
            <DetailCardSkeleton />
            <DetailCardSkeleton />
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <SkeletonBlock className="h-5 w-36" />

              <div className="mt-5 space-y-3">
                <SkeletonBlock className="h-11 w-full" />
                <SkeletonBlock className="h-11 w-full" />
                <SkeletonBlock className="h-11 w-full" />
                <SkeletonBlock className="h-11 w-full" />
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <SkeletonBlock className="h-5 w-32" />

              <div className="mt-5 space-y-5">
                {Array.from({
                  length: 4,
                }).map((_, index) => (
                  <div
                    key={index}
                    className="flex gap-3"
                  >
                    <SkeletonBlock className="size-9 shrink-0 rounded-full" />

                    <div className="flex-1 space-y-2">
                      <SkeletonBlock className="h-4 w-36" />
                      <SkeletonBlock className="h-3 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <span className="sr-only">
        Loading the physical card request...
      </span>
    </main>
  );
}