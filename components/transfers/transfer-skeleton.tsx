function Skeleton({ className }: Readonly<{ className: string }>) {
  return <div className={`animate-pulse rounded-2xl bg-slate-200/80 ${className}`} />;
}

export default function TransferSkeleton() {
  return (
    <div className="min-h-screen bg-slate-950 pb-28">
      <div className="px-5 pt-8">
        <Skeleton className="mx-auto h-9 w-40 bg-white/10" />
        <Skeleton className="mx-auto mt-3 h-5 w-48 bg-white/10" />
        <Skeleton className="mt-6 h-14 w-full bg-white/10" />
        <Skeleton className="mt-5 h-60 w-full bg-white/10" />
      </div>

      <div className="mt-8 rounded-t-[30px] bg-white px-5 pb-10 pt-8">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="mt-4 h-14 w-full" />
        <Skeleton className="mt-5 h-16 w-full" />
        <Skeleton className="mt-4 h-12 w-full" />
        <Skeleton className="mt-5 h-44 w-full" />
        <Skeleton className="mt-5 h-20 w-full" />
        <Skeleton className="mt-5 h-14 w-full" />
      </div>
    </div>
  );
}
