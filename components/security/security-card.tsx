"use client";

import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";

interface SecurityCardProps{
  title:string;
  description:string;
  icon:LucideIcon;
}

export default function SecurityCard({
  title,
  description,
  icon:Icon,
}:SecurityCardProps){
  return(
    <button
      type="button"
      className="flex w-full items-center justify-between rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-violet-200 hover:shadow-md">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <Icon className="h-6 w-6"/>
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>
      <ChevronRight className="h-5 w-5 text-slate-400"/>
    </button>
  );
}
