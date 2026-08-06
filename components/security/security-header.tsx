"use client";

import { Shield } from "lucide-react";

export default function SecurityHeader(){
  return(
    <header className="rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 p-6 text-white shadow-lg">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
          <Shield className="h-7 w-7"/>
        </div>
        <div>
          <h1 className="text-2xl font-bold">Security</h1>
          <p className="mt-1 text-sm text-violet-100">
            Keep your Novera account protected.
          </p>
        </div>
      </div>
    </header>
  );
}
