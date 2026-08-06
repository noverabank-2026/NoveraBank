"use client";

import {
  Headphones,
  MessageCircleMore,
} from "lucide-react";

type ChatEmptyStateProps = {
  available?: boolean;
};

export default function ChatEmptyState({
  available = false,
}: ChatEmptyStateProps) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-[24px] border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-[22px] bg-violet-50 text-violet-700">
        {available ? (
          <MessageCircleMore className="size-7" aria-hidden="true" />
        ) : (
          <Headphones className="size-7" aria-hidden="true" />
        )}
      </span>

      <h2 className="mt-5 text-lg font-bold text-slate-950">
        {available
          ? "Start a conversation"
          : "Live chat is not available"}
      </h2>

      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {available
          ? "Send a message and a Novera Support specialist will reply as soon as possible."
          : "Please create a support request and our team will reply as soon as possible."}
      </p>
    </div>
  );
}
