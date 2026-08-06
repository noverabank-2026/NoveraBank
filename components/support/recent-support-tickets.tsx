"use client";

import Link from "next/link";
import {
  Inbox,
  Plus,
} from "lucide-react";

import SupportTicketCard from "@/components/support/support-ticket-card";
import type {
  SupportTicketDto,
} from "@/lib/support/types";

type RecentSupportTicketsProps = {
  tickets: SupportTicketDto[];
};

export default function RecentSupportTickets({
  tickets,
}: RecentSupportTicketsProps) {
  return (
    <section aria-labelledby="recent-support-tickets-title">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="recent-support-tickets-title"
          className="text-lg font-bold text-slate-950"
        >
          Recent Requests
        </h2>

        {tickets.length > 0 ? (
          <Link
            href="/support/tickets"
            className="text-sm font-bold text-violet-700 transition hover:text-violet-800"
          >
            View all
          </Link>
        ) : null}
      </div>

      {tickets.length > 0 ? (
        <div className="mt-4 space-y-3">
          {tickets.map((ticket) => (
            <SupportTicketCard
              key={ticket.id}
              ticket={ticket}
            />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-[22px] border border-dashed border-slate-300 bg-white p-7 text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Inbox
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <p className="mt-3 text-sm font-semibold text-slate-700">
            You do not have any support requests yet.
          </p>

          <Link
            href="/support/contact"
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-bold text-white transition hover:bg-violet-700"
          >
            <Plus
              className="size-4"
              aria-hidden="true"
            />
            Create request
          </Link>
        </div>
      )}
    </section>
  );
}
