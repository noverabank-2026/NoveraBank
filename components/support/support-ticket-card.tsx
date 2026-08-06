"use client";

import Link from "next/link";
import {
  ChevronRight,
  Clock3,
} from "lucide-react";

import SupportTicketPriorityBadge from "@/components/support/tickets/support-ticket-priority-badge";
import SupportTicketStatusBadge from "@/components/support/tickets/support-ticket-status-badge";
import {
  formatSupportDate,
} from "@/lib/support/formatters";
import type {
  SupportTicketDto,
} from "@/lib/support/types";

type SupportTicketCardProps = {
  ticket: SupportTicketDto;
};

export default function SupportTicketCard({
  ticket,
}: SupportTicketCardProps) {
  return (
    <Link
      href={`/support/tickets/${ticket.id}`}
      className="group block rounded-[20px] border border-slate-200 bg-white p-4 shadow-sm transition hover:border-violet-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-xs font-bold uppercase tracking-wide text-violet-600">
            {ticket.ticketNumber}
          </p>

          <h3 className="mt-2 truncate text-sm font-bold text-slate-950">
            {ticket.subject}
          </h3>
        </div>

        <ChevronRight
          className="mt-1 size-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-violet-600"
          aria-hidden="true"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <SupportTicketStatusBadge
          status={ticket.status}
        />
        <SupportTicketPriorityBadge
          priority={ticket.priority}
        />
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
        <Clock3
          className="size-3.5"
          aria-hidden="true"
        />
        Updated {formatSupportDate(ticket.updatedAt)}
      </p>
    </Link>
  );
}
