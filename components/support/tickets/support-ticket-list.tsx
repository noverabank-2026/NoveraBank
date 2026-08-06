"use client";

import Link from "next/link";
import {
  ChevronRight,
  Inbox,
  MessageSquareText,
} from "lucide-react";

import type {
  SupportTicketDto,
} from "@/lib/support/types";
import {
  formatSupportDate,
  truncateSupportText,
} from "@/lib/support/formatters";
import SupportTicketPriorityBadge from "@/components/support/tickets/support-ticket-priority-badge";
import SupportTicketStatusBadge from "@/components/support/tickets/support-ticket-status-badge";

type SupportTicketListProps = {
  tickets: SupportTicketDto[];
  title?: string;
  emptyMessage?: string;
  loading?: boolean;
};

function TicketSkeleton() {
  return (
    <div className="animate-pulse rounded-[22px] border border-slate-200 bg-white p-5">
      <div className="h-4 w-28 rounded bg-slate-200" />
      <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
      <div className="mt-3 h-4 w-full rounded bg-slate-100" />
      <div className="mt-5 h-8 w-40 rounded-full bg-slate-100" />
    </div>
  );
}

export default function SupportTicketList({
  tickets,
  title = "Support requests",
  emptyMessage = "You do not have any support requests yet.",
  loading = false,
}: SupportTicketListProps) {
  return (
    <section aria-labelledby="support-ticket-list-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2
          id="support-ticket-list-title"
          className="text-lg font-bold text-slate-950"
        >
          {title}
        </h2>

        {!loading && tickets.length > 0 ? (
          <span className="text-xs font-semibold text-slate-400">
            {tickets.length} request
            {tickets.length === 1 ? "" : "s"}
          </span>
        ) : null}
      </div>

      {loading ? (
        <div className="space-y-3">
          <TicketSkeleton />
          <TicketSkeleton />
          <TicketSkeleton />
        </div>
      ) : tickets.length > 0 ? (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link
              key={ticket.id}
              href={`/support/tickets/${ticket.id}`}
              className="group block rounded-[22px] border border-slate-200 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold uppercase tracking-wide text-violet-600">
                    {ticket.ticketNumber}
                  </p>

                  <h3 className="mt-2 truncate text-base font-bold text-slate-950">
                    {ticket.subject}
                  </h3>
                </div>

                <ChevronRight
                  className="mt-1 size-5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600"
                  aria-hidden="true"
                />
              </div>

              {ticket.description ? (
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {truncateSupportText(
                    ticket.description,
                    130,
                  )}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <SupportTicketStatusBadge
                  status={ticket.status}
                />
                <SupportTicketPriorityBadge
                  priority={ticket.priority}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-400">
                <span>
                  Updated{" "}
                  {formatSupportDate(ticket.updatedAt)}
                </span>

                {ticket.messages ? (
                  <span className="inline-flex items-center gap-1.5">
                    <MessageSquareText
                      className="size-3.5"
                      aria-hidden="true"
                    />
                    {ticket.messages.length} message
                    {ticket.messages.length === 1
                      ? ""
                      : "s"}
                  </span>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-[22px] border border-dashed border-slate-300 bg-white p-8 text-center">
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-[20px] bg-slate-100 text-slate-500">
            <Inbox
              className="size-6"
              aria-hidden="true"
            />
          </span>

          <p className="mt-4 text-sm font-semibold text-slate-700">
            {emptyMessage}
          </p>

          <Link
            href="/support/contact"
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
          >
            Create support request
          </Link>
        </div>
      )}
    </section>
  );
}
