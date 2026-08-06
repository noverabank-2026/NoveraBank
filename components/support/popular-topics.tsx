"use client";

import Link from "next/link";
import {
  CircleHelp,
} from "lucide-react";

import PopularTopicItem from "@/components/support/popular-topic-item";
import type {
  SupportTopicDto,
} from "@/lib/support/types";

type PopularTopicsProps = {
  topics: SupportTopicDto[];
};

export default function PopularTopics({
  topics,
}: PopularTopicsProps) {
  return (
    <section aria-labelledby="popular-topics-title">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="popular-topics-title"
          className="text-lg font-bold text-slate-950"
        >
          Popular Topics
        </h2>

        <Link
          href="/support/help-center"
          className="text-sm font-bold text-violet-700 transition hover:text-violet-800"
        >
          View all
        </Link>
      </div>

      {topics.length > 0 ? (
        <div className="mt-4 overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm">
          {topics.map((topic) => (
            <PopularTopicItem
              key={topic.id}
              topic={topic}
            />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-[22px] border border-dashed border-slate-300 bg-white p-6 text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <CircleHelp
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <p className="mt-3 text-sm font-semibold text-slate-700">
            Help Center articles will appear here when available.
          </p>
        </div>
      )}
    </section>
  );
}
