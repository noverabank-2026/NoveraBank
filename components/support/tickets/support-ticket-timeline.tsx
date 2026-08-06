"use client";

import {
  Bot,
  Headphones,
  UserRound,
} from "lucide-react";

import SupportTicketAttachmentList from "@/components/support/tickets/support-ticket-attachment-list";
import type {
  SupportMessageDto,
} from "@/lib/support/types";
import {
  formatSupportDate,
} from "@/lib/support/formatters";

type SupportTicketTimelineProps = {
  messages: SupportMessageDto[];
};

function SenderIcon({
  senderType,
}: {
  senderType: SupportMessageDto["senderType"];
}) {
  if (senderType === "CUSTOMER") {
    return <UserRound className="size-4" />;
  }

  if (senderType === "AGENT") {
    return <Headphones className="size-4" />;
  }

  return <Bot className="size-4" />;
}

export default function SupportTicketTimeline({
  messages,
}: SupportTicketTimelineProps) {
  if (messages.length === 0) {
    return (
      <div className="rounded-[20px] border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
        No messages are available for this request.
      </div>
    );
  }

  return (
    <ol className="space-y-5">
      {messages.map((message) => {
        const customerMessage =
          message.senderType === "CUSTOMER";

        return (
          <li
            key={message.id}
            className={[
              "flex gap-3",
              customerMessage
                ? "justify-end"
                : "justify-start",
            ].join(" ")}
          >
            {!customerMessage ? (
              <span className="mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <SenderIcon
                  senderType={message.senderType}
                />
              </span>
            ) : null}

            <div
              className={[
                "max-w-[85%] rounded-[20px] p-4 sm:max-w-[75%]",
                customerMessage
                  ? "rounded-br-md bg-gradient-to-br from-violet-600 to-indigo-600 text-white"
                  : "rounded-bl-md border border-slate-200 bg-slate-50 text-slate-900",
              ].join(" ")}
            >
              <p className="whitespace-pre-wrap text-sm leading-6">
                {message.body}
              </p>

              {message.attachments.length > 0 ? (
                <div className="mt-4">
                  <SupportTicketAttachmentList
                    attachments={message.attachments}
                    compact
                    title="Attached files"
                  />
                </div>
              ) : null}

              <p
                className={[
                  "mt-3 text-[11px]",
                  customerMessage
                    ? "text-white/70"
                    : "text-slate-400",
                ].join(" ")}
              >
                {formatSupportDate(message.createdAt)}
              </p>
            </div>

            {customerMessage ? (
              <span className="mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <SenderIcon
                  senderType={message.senderType}
                />
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
