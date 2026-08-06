"use client";

import Link from "next/link";
import {
  ArrowLeft,
  MoreHorizontal,
} from "lucide-react";

type LiveChatHeaderProps = {
  title?: string;
  onMenuClick?: () => void;
};

export default function LiveChatHeader({
  title = "Live Chat",
  onMenuClick,
}: LiveChatHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4">
      <Link
        href="/support"
        aria-label="Back to Support"
        className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
      >
        <ArrowLeft className="size-5" aria-hidden="true" />
      </Link>

      <h1 className="text-xl font-bold text-slate-950">
        {title}
      </h1>

      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open live chat menu"
        className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
      >
        <MoreHorizontal className="size-5" aria-hidden="true" />
      </button>
    </header>
  );
}
