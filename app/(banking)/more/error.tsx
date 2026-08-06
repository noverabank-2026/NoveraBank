"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  reset,
}:{
  error: Error & {digest?:string};
  reset:()=>void;
}){
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7"/>
        </div>
        <h1 className="mt-5 text-xl font-bold">Unable to load More</h1>
        <p className="mt-2 text-sm text-slate-500">
          Something went wrong while loading this page.
        </p>
        <button
          onClick={reset}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white">
          <RefreshCw className="h-4 w-4"/>
          Try again
        </button>
      </div>
    </main>
  );
}
