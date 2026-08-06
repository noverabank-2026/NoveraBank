"use client";

import {
  CheckCheck,
  Headphones,
  UserRound,
} from "lucide-react";

import SupportTicketAttachmentList from "@/components/support/tickets/support-ticket-attachment-list";
import {
  formatSupportDate,
} from "@/lib/support/formatters";
import type {
  SupportMessageDto,
} from "@/lib/support/types";

type ChatMessageBubbleProps = {
  message: SupportMessageDto;
};

export default function ChatMessageBubble({
  message,
}: ChatMessageBubbleProps) {
  const fromCustomer = message.senderType === "CUSTOMER";

  return (
    <div
      className={[
        "flex gap-3",
        fromCustomer ? "justify-end" : "justify-start",
      ].join(" ")}
    >
      {!fromCustomer ? (
        <span className="mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
          <Headphones className="size-4" aria-hidden="true" />
        </span>
      ) : null}

      <div
        className={[
          "max-w-[84%] rounded-[20px] px-4 py-3 sm:max-w-[75%]",
          fromCustomer
            ? "rounded-br-md bg-gradient-to-br from-violet-600 to-indigo-600 text-white"
            : "rounded-bl-md border border-slate-200 bg-slate-50 text-slate-900",
        ].join(" ")}
      >
        <p className="whitespace-pre-wrap text-sm leading-6">
          {message.body}
        </p>

        {message.attachments.length > 0 ? (
          <div className="mt-3">
            <SupportTicketAttachmentList
              attachments={message.attachments}
              title="Attachments"
              compact
            />
          </div>
        ) : null}

        <div
          className={[
            "mt-2 flex items-center justify-end gap-1.5 text-[11px]",
            fromCustomer ? "text-white/70" : "text-slate-400",
          ].join(" ")}
        >
          <span>{formatSupportDate(message.createdAt)}</span>
          {fromCustomer && message.isRead ? (
            <CheckCheck className="size-3.5" aria-hidden="true" />
          ) : null}
        </div>
      </div>

      {fromCustomer ? (
        <span className="mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <UserRound className="size-4" aria-hidden="true" />
        </span>
      ) : null}
    </div>
  );
}
