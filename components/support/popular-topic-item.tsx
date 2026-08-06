"use client";

import Link from "next/link";
import {
  ChevronRight,
  CircleHelp,
} from "lucide-react";

import type {
  SupportTopicDto,
} from "@/lib/support/types";

type PopularTopicItemProps = {
  topic: SupportTopicDto;
};

export default function PopularTopicItem({
  topic,
}: PopularTopicItemProps) {
  return (
    <Link
      href={topic.href}
      className="group flex min-h-14 items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-b-0 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-violet-100"
    >
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-violet-50 group-hover:text-violet-700">
        <CircleHelp
          className="size-4"
          aria-hidden="true"
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-slate-800">
          {topic.title}
        </span>
      </span>

      <ChevronRight
        className="size-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600"
        aria-hidden="true"
      />
    </Link>
  );
}
