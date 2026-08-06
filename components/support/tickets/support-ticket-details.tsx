"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Hash,
  MessageSquareText,
  UserRound,
} from "lucide-react";
import {
  useState,
} from "react";

import CloseTicketDialog from "@/components/support/tickets/close-ticket-dialog";
import SupportTicketPriorityBadge from "@/components/support/tickets/support-ticket-priority-badge";
import SupportTicketReplyForm from "@/components/support/tickets/support-ticket-reply-form";
import SupportTicketStatusBadge from "@/components/support/tickets/support-ticket-status-badge";
import SupportTicketTimeline from "@/components/support/tickets/support-ticket-timeline";
import type {
  SupportMessageDto,
  SupportTicketDto,
} from "@/lib/support/types";
import {
  formatSupportDate,
} from "@/lib/support/formatters";

type SupportTicketDetailsProps = {
  ticket: SupportTicketDto;
  onTicketClosed?: () => void;
  onMessageSent?: (message: SupportMessageDto) => void;
};

export default function SupportTicketDetails({
  ticket,
  onTicketClosed,
  onMessageSent,
}: SupportTicketDetailsProps) {
  const [closeDialogOpen, setCloseDialogOpen] =
    useState(false);

  const closed = ticket.status === "CLOSED";

  return (
    <div className="mx-auto w-full max-w-4xl">
      <header className="mb-6 flex items-center gap-3">
        <Link
          href="/support/tickets"
          aria-label="Back to support requests"
          className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft
            className="size-5"
            aria-hidden="true"
          />
        </Link>

        <div className="min-w-0">
          <p className="font-mono text-xs font-bold uppercase tracking-wide text-violet-600">
            {ticket.ticketNumber}
          </p>
          <h1 className="truncate text-2xl font-bold tracking-tight text-slate-950">
            {ticket.subject}
          </h1>
        </div>
      </header>

      <section className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap gap-2">
              <SupportTicketStatusBadge
                status={ticket.status}
              />
              <SupportTicketPriorityBadge
                priority={ticket.priority}
              />
            </div>

            <p className="mt-4 max-w-2xl whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {ticket.description ||
                "No additional description is available."}
            </p>
          </div>

          {!closed ? (
            <button
              type="button"
              onClick={() => setCloseDialogOpen(true)}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-rose-200 px-4 text-sm font-bold text-rose-700 transition hover:bg-rose-50"
            >
              Close request
            </button>
          ) : null}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <Hash className="size-3.5" />
              Category
            </p>
            <p className="mt-2 text-sm font-bold text-slate-900">
              {ticket.category}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <CalendarDays className="size-3.5" />
              Created
            </p>
            <p className="mt-2 text-sm font-bold text-slate-900">
              {formatSupportDate(ticket.createdAt)}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <Clock3 className="size-3.5" />
              Updated
            </p>
            <p className="mt-2 text-sm font-bold text-slate-900">
              {formatSupportDate(ticket.updatedAt)}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <UserRound className="size-3.5" />
              Assigned agent
            </p>
            <p className="mt-2 text-sm font-bold text-slate-900">
              {ticket.assignedAgentId
                ? "Assigned"
                : "Not assigned"}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-2">
          <MessageSquareText
            className="size-5 text-violet-700"
            aria-hidden="true"
          />
          <h2 className="text-lg font-bold text-slate-950">
            Conversation
          </h2>
        </div>

        <SupportTicketTimeline
          messages={ticket.messages ?? []}
        />
      </section>

      <div className="mt-5">
        <SupportTicketReplyForm
          ticketId={ticket.id}
          disabled={closed}
          onMessageSent={onMessageSent}
        />
      </div>

      <CloseTicketDialog
        open={closeDialogOpen}
        ticketId={ticket.id}
        ticketNumber={ticket.ticketNumber}
        onClose={() => setCloseDialogOpen(false)}
        onClosed={onTicketClosed}
      />
    </div>
  );
}
