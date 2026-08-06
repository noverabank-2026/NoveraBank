import type {
  SupportAttachmentDto,
  SupportMessageDto,
  SupportTicketDto,
} from "@/lib/support/types";

export function serializeSupportAttachment(
  attachment: {
    id: string;
    fileName: string;
    mimeType: string;
    size: number;
    storagePath: string;
    createdAt: Date;
  },
): SupportAttachmentDto {
  return {
    id: attachment.id,
    fileName: attachment.fileName,
    mimeType: attachment.mimeType,
    size: attachment.size,
    storagePath: attachment.storagePath,
    createdAt: attachment.createdAt.toISOString(),
  };
}

export function serializeSupportMessage(
  message: {
    id: string;
    ticketId: string | null;
    chatSessionId: string | null;
    senderType: string;
    senderId: string | null;
    body: string;
    isRead: boolean;
    readAt: Date | null;
    createdAt: Date;
    attachments?: Array<{
      id: string;
      fileName: string;
      mimeType: string;
      size: number;
      storagePath: string;
      createdAt: Date;
    }>;
  },
): SupportMessageDto {
  return {
    id: message.id,
    ticketId: message.ticketId,
    chatSessionId: message.chatSessionId,
    senderType:
      message.senderType as SupportMessageDto["senderType"],
    senderId: message.senderId,
    body: message.body,
    isRead: message.isRead,
    readAt: message.readAt?.toISOString() ?? null,
    createdAt: message.createdAt.toISOString(),
    attachments: (message.attachments ?? []).map(
      serializeSupportAttachment,
    ),
  };
}

export function serializeSupportTicket(
  ticket: {
    id: string;
    publicId: string;
    ticketNumber: string;
    userId: string;
    category: string;
    subject: string;
    description: string;
    status: string;
    priority: string;
    assignedAgentId: string | null;
    createdAt: Date;
    updatedAt: Date;
    resolvedAt: Date | null;
    closedAt: Date | null;
    lastMessageAt: Date | null;
    messages?: Parameters<typeof serializeSupportMessage>[0][];
  },
): SupportTicketDto {
  return {
    id: ticket.id,
    publicId: ticket.publicId,
    ticketNumber: ticket.ticketNumber,
    userId: ticket.userId,
    category:
      ticket.category as SupportTicketDto["category"],
    subject: ticket.subject,
    description: ticket.description,
    status: ticket.status as SupportTicketDto["status"],
    priority:
      ticket.priority as SupportTicketDto["priority"],
    assignedAgentId: ticket.assignedAgentId,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
    resolvedAt: ticket.resolvedAt?.toISOString() ?? null,
    closedAt: ticket.closedAt?.toISOString() ?? null,
    lastMessageAt:
      ticket.lastMessageAt?.toISOString() ?? null,
    ...(ticket.messages
      ? {
          messages: ticket.messages.map(
            serializeSupportMessage,
          ),
        }
      : {}),
  };
}
