function Skeleton({ className }: Readonly<{ className: string }>) {
  return <div className={`animate-pulse rounded-2xl bg-slate-200/80 ${className}`} />;
}

export default function AccountsSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      <div className="bg-slate-950 px-5 pb-8 pt-6">
        <Skeleton className="h-10 w-40 bg-white/10" />
        <Skeleton className="mt-3 h-5 w-64 bg-white/10" />
        <div className="mt-5 grid gap-4 md:grid-cols-[1.3fr_.7fr]">
          <Skeleton className="h-64 w-full bg-white/10" />
          <div className="space-y-3">
            <Skeleton className="h-[72px] w-full bg-white/10" />
            <Skeleton className="h-[72px] w-full bg-white/10" />
            <Skeleton className="h-[72px] w-full bg-white/10" />
          </div>
        </div>
      </div>
      <div className="-mt-4 rounded-t-[30px] bg-white px-5 pb-8 pt-8">
        <Skeleton className="h-7 w-36" />
        <div className="mt-4 space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="mt-7 h-7 w-36" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-36 w-full" />)}
        </div>
        <Skeleton className="mt-7 h-40 w-full" />
        <Skeleton className="mt-7 h-52 w-full" />
      </div>
    </div>
  );
}
