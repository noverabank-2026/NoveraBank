import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { TRANSFER_MAX_SEARCH_RESULTS } from "@/lib/transfers/constants";

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function normalizeIban(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

function normalizePhone(value: string): string {
  return value.replace(/[^\d+]/g, "");
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function looksLikeEmail(value: string): boolean {
  return value.includes("@");
}

function looksLikeIban(value: string): boolean {
  const normalized = normalizeIban(value);

  return /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(normalized);
}

function buildRecipientSearchFilters(
  query: string,
): Prisma.UserWhereInput[] {
  const trimmedQuery = query.trim();
  const normalizedEmail = normalizeEmail(trimmedQuery);
  const normalizedIban = normalizeIban(trimmedQuery);
  const normalizedPhone = normalizePhone(trimmedQuery);

  const filters: Prisma.UserWhereInput[] = [];

  /*
   * Email search:
   * - exact match when a complete email is entered;
   * - partial match remains available for the recipient autocomplete.
   */
  if (looksLikeEmail(trimmedQuery)) {
    filters.push({
      normalizedEmail: {
        equals: normalizedEmail,
      },
    });
  } else {
    filters.push({
      normalizedEmail: {
        contains: normalizedEmail,
      },
    });
  }

  /*
   * Phone search.
   * Ignore very short normalized values to avoid returning unrelated users.
   */
  if (normalizedPhone.length >= 3) {
    filters.push({
      phone: {
        contains: normalizedPhone,
      },
    });
  }

  /*
   * User publicId is stored as UUID.
   * Never send a CUID, email or arbitrary text to a UUID filter.
   */
  if (isUuid(trimmedQuery)) {
    filters.push({
      publicId: {
        equals: trimmedQuery,
      },
    });
  }

  /*
   * Internal Novera IBAN search.
   * Both formatted and compact IBAN values are supported.
   */
  if (looksLikeIban(trimmedQuery)) {
    filters.push({
      accounts: {
        some: {
          status: "ACTIVE",
          frozenAt: null,
          closedAt: null,
          OR: [
            {
              normalizedIban: {
                equals: normalizedIban,
              },
            },
            {
              iban: {
                equals: normalizedIban,
              },
            },
            {
              iban: {
                equals: trimmedQuery.toUpperCase(),
              },
            },
          ],
        },
      },
    });
  }

  return filters;
}

export async function searchEligibleRecipients(
  userId: string,
  query: string,
) {
  const trimmedQuery = query.trim();
  const searchFilters =
    buildRecipientSearchFilters(trimmedQuery);

  if (searchFilters.length === 0) {
    return [];
  }

  return prisma.user.findMany({
    where: {
      id: {
        not: userId,
      },
      status: "ACTIVE",
      deletedAt: null,
      kycCase: {
        is: {
          status: "VERIFIED",
        },
      },
      accounts: {
        some: {
          status: "ACTIVE",
          frozenAt: null,
          closedAt: null,
        },
      },
      OR: searchFilters,
    },
    take: TRANSFER_MAX_SEARCH_RESULTS,
    orderBy: [
      {
        firstName: "asc",
      },
      {
        lastName: "asc",
      },
    ],
    select: {
      id: true,
      publicId: true,
      firstName: true,
      middleName: true,
      lastName: true,
      email: true,
      phone: true,
      accounts: {
        where: {
          status: "ACTIVE",
          frozenAt: null,
          closedAt: null,
        },
        take: 1,
        orderBy: {
          createdAt: "asc",
        },
        select: {
          id: true,
          publicId: true,
          currency: true,
          displayName: true,
          iban: true,
          normalizedIban: true,
          accountNumber: true,
        },
      },
    },
  });
}