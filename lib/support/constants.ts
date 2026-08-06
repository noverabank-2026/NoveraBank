export const SUPPORT_EMAIL = "support@my-novera.com";
export const SUPPORT_PHONE_UK = "+447520653956";
export const SUPPORT_PHONE_CA = "+12268282296";

export const SUPPORT_PHONES = [
  SUPPORT_PHONE_UK,
  SUPPORT_PHONE_CA,
] as const;

export const SUPPORT_MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024;

export const SUPPORT_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

export const SUPPORT_ALLOWED_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".pdf",
] as const;

export const SUPPORT_TICKET_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "WAITING_FOR_REPLY",
  "WAITING_FOR_CUSTOMER",
  "RESOLVED",
  "CLOSED",
] as const;

export const SUPPORT_TICKET_PRIORITIES = [
  "LOW",
  "NORMAL",
  "HIGH",
  "URGENT",
] as const;

export const SUPPORT_MESSAGE_SENDERS = [
  "CUSTOMER",
  "AGENT",
  "SYSTEM",
] as const;

export const CHAT_SESSION_STATUSES = [
  "OPEN",
  "WAITING",
  "ACTIVE",
  "ENDED",
] as const;

export const SUPPORT_NOTIFICATION_TYPES = [
  "AGENT_REPLY",
  "TICKET_UPDATED",
  "TICKET_RESOLVED",
  "NEW_MESSAGE",
] as const;

export const SUPPORT_CATEGORIES = [
  "ACCOUNTS",
  "CARDS",
  "TRANSFERS",
  "LOANS",
  "SECURITY",
  "DEPOSITS",
  "WITHDRAWALS",
  "PROFILE",
  "KYC",
  "SETTINGS",
  "OTHER",
] as const;

export const SUPPORT_POLL_INTERVAL_MS = 5_000;
export const SUPPORT_TICKET_PAGE_SIZE = 20;
export const SUPPORT_MESSAGE_PAGE_SIZE = 50;
export const SUPPORT_TICKET_NUMBER_PREFIX = "NVS";