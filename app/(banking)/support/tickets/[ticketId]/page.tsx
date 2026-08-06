"use client";

import {
  AlertCircle,
  LoaderCircle,
} from "lucide-react";
import {
  use,
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  useRouter,
} from "next/navigation";

import SupportTicketDetails from "@/components/support/tickets/support-ticket-details";
import type {
  SupportMessageDto,
  SupportTicketDto,
} from "@/lib/support/types";

type TicketApiResponse =
  | {
      success: true;
      ticket: SupportTicketDto;
    }
  | {
      success: false;
      message?: string;
    };

type SupportTicketPageProps = {
  params: Promise<{
    ticketId: string;
  }>;
};

export default function SupportTicketPage({
  params,
}: SupportTicketPageProps) {
  const { ticketId } = use(params);
  const router = useRouter();

  const [ticket, setTicket] =
    useState<SupportTicketDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(
    null,
  );

  const loadTicket = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/support/tickets/${encodeURIComponent(
          ticketId,
        )}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          credentials: "include",
          cache: "no-store",
        },
      );

      const payload = (await response
        .json()
        .catch(() => null)) as
        | TicketApiResponse
        | null;

      if (
        !response.ok ||
        !payload ||
        payload.success !== true
      ) {
        throw new Error(
          payload &&
            payload.success === false &&
            typeof payload.message === "string"
            ? payload.message
            : "The support request could not be loaded.",
        );
      }

      setTicket(payload.ticket);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The support request could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    void loadTicket();
  }, [loadTicket]);

  function handleMessageSent(
    message: SupportMessageDto,
  ) {
    setTicket((current) => {
      if (!current) {
        return current;
      }

      return {
        ...current,
        updatedAt: message.createdAt,
        lastMessageAt: message.createdAt,
        messages: [
          ...(current.messages ?? []),
          message,
        ],
      };
    });
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
        <div className="flex min-h-64 items-center justify-center">
          <LoaderCircle
            className="size-7 animate-spin text-violet-600"
            aria-label="Loading support request"
          />
        </div>
      </main>
    );
  }

  if (!ticket || error) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
        <div className="mx-auto w-full max-w-3xl rounded-[22px] border border-rose-200 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 size-5 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <div>
              <h1 className="font-bold text-slate-950">
                Support request unavailable
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {error ??
                  "The support request could not be loaded."}
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <SupportTicketDetails
        ticket={ticket}
        onMessageSent={handleMessageSent}
        onTicketClosed={() => {
          router.refresh();
          void loadTicket();
        }}
      />
    </main>
  );
}
