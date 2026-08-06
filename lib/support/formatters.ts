import type {
  SupportTicketPriority,
  SupportTicketStatus,
} from "@/lib/support/types";

export function formatSupportStatus(
  status: SupportTicketStatus,
): string {
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatSupportPriority(
  priority: SupportTicketPriority,
): string {
  return (
    priority.charAt(0).toUpperCase() +
    priority.slice(1).toLowerCase()
  );
}

export function formatSupportDate(
  value: Date | string | null | undefined,
): string {
  if (!value) {
    return "Not available";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function truncateSupportText(
  value: string,
  maximum = 120,
): string {
  const normalized = value.trim();

  return normalized.length > maximum
    ? `${normalized.slice(0, maximum - 1)}…`
    : normalized;
}
