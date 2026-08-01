function SkeletonBlock({
  className,
}: {
  className: string;
}) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-slate-200/80 ${className}`}
    />
  );
}

export default function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      <div className="bg-slate-950 px-5 pb-6 pt-8">
        <SkeletonBlock className="h-5 w-28 bg-white/10" />
        <SkeletonBlock className="mt-3 h-9 w-56 bg-white/10" />
        <SkeletonBlock className="mt-5 h-72 w-full bg-white/10" />
        <SkeletonBlock className="mt-4 h-28 w-full bg-white/10" />
      </div>

      <div className="space-y-5 px-5 pt-5">
        <SkeletonBlock className="h-28 w-full" />
        <SkeletonBlock className="h-44 w-full" />
        <SkeletonBlock className="h-44 w-full" />
        <SkeletonBlock className="h-40 w-full" />
      </div>
    </div>
  );
}
