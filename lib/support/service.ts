import {
  Prisma,
  type SupportTicketStatus,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";
import {
  createSupportAuditLog,
} from "@/lib/support/audit";
import {
  SUPPORT_EMAIL,
  SUPPORT_PHONES,
  SUPPORT_TICKET_PAGE_SIZE,
} from "@/lib/support/constants";
import {
  countUnreadSupportNotifications,
} from "@/lib/support/notifications";
import {
  getSupportOverviewUser,
  getUserSupportTicket,
  listUserSupportTickets,
} from "@/lib/support/queries";
import {
  createSupportTicketNumber,
} from "@/lib/support/ticket-number";
import {
  SupportError,
} from "@/lib/support/types";
import type {
  CreateSupportTicketInput,
  SendSupportMessageInput,
  StartLiveChatInput,
  SupportAttachmentDto,
  SupportMessageDto,
  SupportOverviewDto,
  SupportTicketDto,
  SupportTicketListResult,
} from "@/lib/support/types";

type SupportTicketRow =
  Prisma.SupportTicketGetPayload<Record<string, never>>;

type SupportTicketDetailsRow =
  Prisma.SupportTicketGetPayload<{
    include: {
      messages: true;
    };
  }>;

function isJsonObject(
  value: Prisma.JsonValue,
): value is Prisma.JsonObject {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function serializeJsonAttachments(
  value: Prisma.JsonValue | null,
): SupportAttachmentDto[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (!isJsonObject(item)) {
      return [];
    }

    const id =
      typeof item.id === "string" ? item.id : null;
    const fileName =
      typeof item.fileName === "string"
        ? item.fileName
        : null;
    const mimeType =
      typeof item.mimeType === "string"
        ? item.mimeType
        : null;
    const size =
      typeof item.size === "number"
        ? item.size
        : null;
    const storagePath =
      typeof item.storagePath === "string"
        ? item.storagePath
        : null;
    const createdAt =
      typeof item.createdAt === "string"
        ? item.createdAt
        : null;

    if (
      !id ||
      !fileName ||
      !mimeType ||
      size === null ||
      !storagePath ||
      !createdAt
    ) {
      return [];
    }

    return [
      {
        id,
        fileName,
        mimeType,
        size,
        storagePath,
        createdAt,
      },
    ];
  });
}

function serializeMessage(
  message: SupportTicketDetailsRow["messages"][number],
): SupportMessageDto {
  return {
    id: message.id,
    ticketId: message.ticketId,
    chatSessionId: null,
    senderType:
      message.senderType as SupportMessageDto["senderType"],
    senderId: message.senderId,
    body: message.body,
    isRead: message.readAt !== null,
    readAt: message.readAt?.toISOString() ?? null,
    createdAt: message.createdAt.toISOString(),
    attachments: serializeJsonAttachments(
      message.attachments,
    ),
  };
}

function serializeTicket(
  ticket: SupportTicketRow,
): SupportTicketDto {
  return {
    id: ticket.id,
    publicId: ticket.publicId,
    ticketNumber: ticket.reference,
    userId: ticket.customerId,
    category:
      ticket.category as SupportTicketDto["category"],
    subject: ticket.subject,
    description: "",
    status:
      ticket.status as SupportTicketDto["status"],
    priority:
      ticket.priority as SupportTicketDto["priority"],
    assignedAgentId: ticket.assignedAgentId,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
    resolvedAt: ticket.resolvedAt?.toISOString() ?? null,
    closedAt: ticket.closedAt?.toISOString() ?? null,
    lastMessageAt:
      ticket.lastMessageAt?.toISOString() ?? null,
  };
}

function serializeTicketDetails(
  ticket: SupportTicketDetailsRow,
): SupportTicketDto {
  const firstCustomerMessage =
    ticket.messages.find(
      (message) =>
        message.senderType === "CUSTOMER" &&
        !message.isInternal,
    ) ?? ticket.messages[0];

  return {
    ...serializeTicket(ticket),
    description: firstCustomerMessage?.body ?? "",
    messages: ticket.messages.map(serializeMessage),
  };
}

export async function getSupportOverview(
  userId: string,
): Promise<SupportOverviewDto> {
  const [
    user,
    recentTickets,
    unreadNotifications,
  ] = await Promise.all([
    getSupportOverviewUser(userId),
    listUserSupportTickets({
      userId,
      limit: 3,
    }),
    countUnreadSupportNotifications(userId),
  ]);

  if (!user) {
    throw new SupportError(
      "NOT_FOUND",
      "The customer account was not found.",
      404,
    );
  }

  return {
    firstName: user.firstName,
    liveChatAvailable: false,
    supportEmail: SUPPORT_EMAIL,
    supportPhones: [...SUPPORT_PHONES],
    popularTopics: [],
    recentTickets: recentTickets
      .slice(0, 3)
      .map(serializeTicket),
    unreadNotifications,
  };
}

export async function listCustomerSupportTickets({
  userId,
  cursor,
  limit = SUPPORT_TICKET_PAGE_SIZE,
  status,
}: {
  userId: string;
  cursor?: string;
  limit?: number;
  status?: SupportTicketStatus;
}): Promise<SupportTicketListResult> {
  const rows = await listUserSupportTickets({
    userId,
    cursor,
    limit,
    status,
  });

  const hasMore = rows.length > limit;
  const items = hasMore
    ? rows.slice(0, limit)
    : rows;

  return {
    items: items.map(serializeTicket),
    nextCursor: hasMore
      ? items.at(-1)?.id ?? null
      : null,
  };
}

export async function createCustomerSupportTicket({
  userId,
  input,
  ipAddress,
  userAgent,
}: {
  userId: string;
  input: CreateSupportTicketInput;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<SupportTicketDto> {
  const created = await prisma.$transaction(
    async (transaction) => {
      const now = new Date();

      const ticket =
        await transaction.supportTicket.create({
          data: {
            customerId: userId,
            reference: createSupportTicketNumber(),
            category: input.category,
            subject: input.subject,
            priority: input.priority ?? "NORMAL",
            status: "OPEN",
            lastMessageAt: now,
          },
        });

      await transaction.supportMessage.create({
        data: {
          ticketId: ticket.id,
          senderType: "CUSTOMER",
          senderId: userId,
          body: input.description,
          attachments: Prisma.JsonNull,
          isInternal: false,
        },
      });

      await createSupportAuditLog(
        {
          userId,
          ticketId: ticket.id,
          action: "TICKET_CREATED",
          metadata: {
            category: input.category,
            subject: input.subject,
          },
          ipAddress,
          userAgent,
        },
        transaction,
      );

      return ticket;
    },
  );

  return serializeTicket(created);
}

export async function getCustomerSupportTicket({
  userId,
  ticketId,
}: {
  userId: string;
  ticketId: string;
}): Promise<SupportTicketDto> {
  const ticket = await getUserSupportTicket({
    userId,
    ticketId,
  });

  if (!ticket) {
    throw new SupportError(
      "NOT_FOUND",
      "The support request was not found.",
      404,
    );
  }

  return serializeTicketDetails(ticket);
}

export async function sendCustomerTicketMessage({
  userId,
  ticketId,
  input,
  ipAddress,
  userAgent,
}: {
  userId: string;
  ticketId: string;
  input: SendSupportMessageInput;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<SupportMessageDto> {
  const ticket = await getUserSupportTicket({
    userId,
    ticketId,
  });

  if (!ticket) {
    throw new SupportError(
      "NOT_FOUND",
      "The support request was not found.",
      404,
    );
  }

  if (ticket.status === "CLOSED") {
    throw new SupportError(
      "TICKET_CLOSED",
      "This support request is closed.",
      409,
    );
  }

  const created = await prisma.$transaction(
    async (transaction) => {
      const message =
        await transaction.supportMessage.create({
          data: {
            ticketId,
            senderType: "CUSTOMER",
            senderId: userId,
            body: input.body,
            attachments:
              input.attachmentIds &&
              input.attachmentIds.length > 0
                ? input.attachmentIds
                : Prisma.JsonNull,
            isInternal: false,
          },
        });

      await transaction.supportTicket.update({
        where: {
          id: ticketId,
        },
        data: {
          status: "OPEN",
          lastMessageAt: message.createdAt,
        },
      });

      await createSupportAuditLog(
        {
          userId,
          ticketId,
          action: "MESSAGE_SENT",
          ipAddress,
          userAgent,
        },
        transaction,
      );

      return message;
    },
  );

  return {
    id: created.id,
    ticketId: created.ticketId,
    chatSessionId: null,
    senderType:
      created.senderType as SupportMessageDto["senderType"],
    senderId: created.senderId,
    body: created.body,
    isRead: created.readAt !== null,
    readAt: created.readAt?.toISOString() ?? null,
    createdAt: created.createdAt.toISOString(),
    attachments: serializeJsonAttachments(
      created.attachments,
    ),
  };
}

export async function startCustomerLiveChat({
  userId: _userId,
  input: _input,
  ipAddress: _ipAddress,
  userAgent: _userAgent,
}: {
  userId: string;
  input: StartLiveChatInput;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<never> {
  throw new SupportError(
    "SUPPORT_UNAVAILABLE",
    "Live chat is not available yet. Please create a support request.",
    503,
  );
}