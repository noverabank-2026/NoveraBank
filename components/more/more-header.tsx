"use client";

import { Grid2x2, Sparkles } from "lucide-react";

export default function MoreHeader() {
  return (
    <header className="rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 p-6 text-white shadow-lg">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
          <Grid2x2 className="h-7 w-7" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">More</h1>
            <Sparkles className="h-5 w-5" />
          </div>
          <p className="mt-1 text-sm text-violet-100">
            Quick access to your account options and services.
          </p>
        </div>
      </div>
    </header>
  );
}
