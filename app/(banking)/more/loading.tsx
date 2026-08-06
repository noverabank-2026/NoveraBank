export default function Loading(){
  return (
    <main className="min-h-full bg-slate-50 px-4 py-5">
      <div className="mx-auto max-w-3xl space-y-6 animate-pulse">
        <div className="h-36 rounded-3xl bg-slate-200"/>
        <div className="rounded-3xl bg-white p-4 shadow-sm">
          {Array.from({length:8}).map((_,i)=>(
            <div key={i} className="flex items-center gap-4 py-4 border-b last:border-b-0">
              <div className="h-11 w-11 rounded-2xl bg-slate-200"/>
              <div className="h-4 w-40 rounded bg-slate-200"/>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
