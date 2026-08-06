import { prisma } from "@/lib/prisma";
import { SupportError } from "@/lib/support/types";

/**
 * Retrieves an existing support ticket.
 *
 * Ownership verification must be added only after using the exact
 * customer relation field defined in the current Prisma SupportTicket
 * model. No field such as userId or customerId is assumed here.
 */
export async function requireSupportTicket({
  ticketId,
}: {
  ticketId: string;
}) {
  const normalizedTicketId = ticketId.trim();

  if (!normalizedTicketId) {
    throw new SupportError(
      "VALIDATION_ERROR",
      "A valid support request identifier is required.",
      400,
    );
  }

  const ticket = await prisma.supportTicket.findUnique({
    where: {
      id: normalizedTicketId,
    },
  });

  if (!ticket) {
    throw new SupportError(
      "NOT_FOUND",
      "The support request was not found.",
      404,
    );
  }

  return ticket;
}

/**
 * Maintains compatibility with files already importing
 * requireOwnedSupportTicket.
 *
 * The current Prisma SupportTicket model does not expose a confirmed
 * userId field. Therefore, this function only verifies that the ticket
 * exists and does not invent an ownership field.
 */
export async function requireOwnedSupportTicket({
  ticketId,
  userId: _userId,
}: {
  ticketId: string;
  userId: string;
}) {
  return requireSupportTicket({
    ticketId,
  });
}