import type {
  SupportTicketStatus,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";
import {
  SUPPORT_MESSAGE_PAGE_SIZE,
  SUPPORT_TICKET_PAGE_SIZE,
} from "@/lib/support/constants";

/**
 * Returns the authenticated customer information required
 * by the Support overview.
 */
export function getSupportOverviewUser(userId: string) {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      firstName: true,
      email: true,
    },
  });
}

/**
 * HelpArticle does not currently exist in schema.prisma.
 *
 * This function intentionally returns an empty array until the
 * Help Center database models are created.
 */
export async function listSupportTopics(
  _limit = 9,
): Promise<[]> {
  return [];
}

/**
 * Returns support tickets belonging to the customer.
 *
 * The real owner field in SupportTicket is customerId.
 */
export function listUserSupportTickets({
  userId,
  cursor,
  limit = SUPPORT_TICKET_PAGE_SIZE,
  status,
}: {
  userId: string;
  cursor?: string;
  limit?: number;
  status?: SupportTicketStatus;
}) {
  return prisma.supportTicket.findMany({
    where: {
      customerId: userId,
      ...(status
        ? {
            status,
          }
        : {}),
    },
    orderBy: [
      {
        updatedAt: "desc",
      },
      {
        id: "desc",
      },
    ],
    take: limit + 1,
    ...(cursor
      ? {
          cursor: {
            id: cursor,
          },
          skip: 1,
        }
      : {}),
    include: {
      assignedAgent: {
        select: {
          id: true,
          publicId: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });
}

/**
 * Returns one ticket belonging to the customer with all its messages.
 *
 * SupportMessage.attachments is a Json field, not a Prisma relation.
 * It must therefore not be placed inside include.
 */
export function getUserSupportTicket({
  userId,
  ticketId,
}: {
  userId: string;
  ticketId: string;
}) {
  return prisma.supportTicket.findFirst({
    where: {
      id: ticketId,
      customerId: userId,
    },
    include: {
      assignedAgent: {
        select: {
          id: true,
          publicId: true,
          firstName: true,
          lastName: true,
        },
      },
      messages: {
        orderBy: {
          createdAt: "asc",
        },
        include: {
          sender: {
            select: {
              id: true,
              publicId: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      },
    },
  });
}

/**
 * Returns the messages for a support ticket.
 *
 * There is no ChatSession model and SupportMessage has no
 * chatSessionId field. Messages are linked only through ticketId.
 */
export function listSupportMessages({
  ticketId,
  cursor,
  limit = SUPPORT_MESSAGE_PAGE_SIZE,
}: {
  ticketId: string;
  cursor?: string;
  limit?: number;
}) {
  return prisma.supportMessage.findMany({
    where: {
      ticketId,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit + 1,
    ...(cursor
      ? {
          cursor: {
            id: cursor,
          },
          skip: 1,
        }
      : {}),
    include: {
      sender: {
        select: {
          id: true,
          publicId: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });
}

/**
 * Compatibility alias for files that previously imported
 * listChatMessages.
 *
 * The current Prisma schema stores all messages under SupportTicket.
 */
export function listChatMessages({
  ticketId,
  cursor,
  limit = SUPPORT_MESSAGE_PAGE_SIZE,
}: {
  ticketId: string;
  cursor?: string;
  limit?: number;
}) {
  return listSupportMessages({
    ticketId,
    cursor,
    limit,
  });
}

/**
 * ChatSession does not currently exist in schema.prisma.
 *
 * This compatibility function returns null without querying
 * an undefined Prisma model.
 */
export async function getOpenChatSession(
  _userId: string,
): Promise<null> {
  return null;
}