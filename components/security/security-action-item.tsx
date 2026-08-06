"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";

interface SecurityActionItemProps{
  title:string;
  description:string;
  href:string;
  icon:LucideIcon;
  badge?:string;
  danger?:boolean;
}

export default function SecurityActionItem({
  title,
  description,
  href,
  icon:Icon,
  badge,
  danger=false,
}:SecurityActionItemProps){
  return(
    <Link
      href={href}
      className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-slate-50"
    >
      <div className="flex items-center gap-4">
        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
          danger ? "bg-red-50 text-red-600" : "bg-violet-50 text-violet-600"
        }`}>
          <Icon className="h-5 w-5"/>
        </div>

        <div>
          <h3 className={`text-sm font-semibold ${
            danger ? "text-red-600" : "text-slate-900"
          }`}>
            {title}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {badge ? (
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            {badge}
          </span>
        ) : null}
        <ChevronRight className="h-5 w-5 text-slate-400"/>
      </div>
    </Link>
  );
}
