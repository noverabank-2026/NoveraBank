export default function AddMoneyLoadingState() {
  return (
    <div
      aria-label="Loading Add Money"
      className="animate-pulse space-y-4"
    >
      <div className="h-44 rounded-[26px] bg-slate-200" />
      <div className="h-16 rounded-[20px] bg-slate-200" />
      <div className="h-20 rounded-[22px] bg-slate-200" />
      <div className="h-20 rounded-[22px] bg-slate-200" />
      <div className="h-12 rounded-2xl bg-slate-200" />
    </div>
  );
}
