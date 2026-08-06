import type {
  CHAT_SESSION_STATUSES,
  SUPPORT_CATEGORIES,
  SUPPORT_MESSAGE_SENDERS,
  SUPPORT_NOTIFICATION_TYPES,
  SUPPORT_TICKET_PRIORITIES,
  SUPPORT_TICKET_STATUSES,
} from "@/lib/support/constants";

export type SupportTicketStatus =
  (typeof SUPPORT_TICKET_STATUSES)[number];

export type SupportTicketPriority =
  (typeof SUPPORT_TICKET_PRIORITIES)[number];

export type SupportMessageSender =
  (typeof SUPPORT_MESSAGE_SENDERS)[number];

export type ChatSessionStatus =
  (typeof CHAT_SESSION_STATUSES)[number];

export type SupportNotificationType =
  (typeof SUPPORT_NOTIFICATION_TYPES)[number];

export type SupportCategoryCode =
  (typeof SUPPORT_CATEGORIES)[number];

export type SupportAttachmentDto = {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
  storagePath: string;
  createdAt: string;
};

export type SupportMessageDto = {
  id: string;
  ticketId: string | null;
  chatSessionId: string | null;
  senderType: SupportMessageSender;
  senderId: string | null;
  body: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  attachments: SupportAttachmentDto[];
};

export type SupportTicketDto = {
  id: string;
  publicId: string;
  ticketNumber: string;
  userId: string;
  category: SupportCategoryCode;
  subject: string;
  description: string;
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  assignedAgentId: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  closedAt: string | null;
  lastMessageAt: string | null;
  messages?: SupportMessageDto[];
};

export type SupportTopicDto = {
  id: string;
  slug: string;
  title: string;
  category: SupportCategoryCode;
  summary: string;
  href: string;
};

export type SupportOverviewDto = {
  firstName: string;
  liveChatAvailable: boolean;
  supportEmail: string;
  supportPhones: string[];
  popularTopics: SupportTopicDto[];
  recentTickets: SupportTicketDto[];
  unreadNotifications: number;
};

export type SupportTicketListResult = {
  items: SupportTicketDto[];
  nextCursor: string | null;
};

export type CreateSupportTicketInput = {
  category: SupportCategoryCode;
  subject: string;
  description: string;
  priority?: SupportTicketPriority;
};

export type SendSupportMessageInput = {
  body: string;
  attachmentIds?: string[];
};

export type StartLiveChatInput = {
  initialMessage?: string;
};

export type SupportUploadResult = {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
  storagePath: string;
};

export type SupportErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "INVALID_FILE"
  | "FILE_TOO_LARGE"
  | "UNSUPPORTED_FILE_TYPE"
  | "TICKET_CLOSED"
  | "CHAT_ENDED"
  | "SUPPORT_UNAVAILABLE"
  | "DATABASE_ERROR";

export class SupportError extends Error {
  readonly code: SupportErrorCode;
  readonly status: number;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(
    code: SupportErrorCode,
    message: string,
    status = 400,
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "SupportError";
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
