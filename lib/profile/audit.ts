import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type {
  ProfileAuditAction,
  ProfileAuditContext,
} from "@/lib/profile/types";

type ProfileAuditClient =
  | typeof prisma
  | Prisma.TransactionClient;

export type ProfileAuditValue =
  | string
  | number
  | boolean
  | Date
  | null
  | undefined
  | Record<string, unknown>
  | unknown[];

export type CreateProfileAuditInput = {
  userId: string;
  action: ProfileAuditAction;
  field: string;
  oldValue?: ProfileAuditValue;
  newValue?: ProfileAuditValue;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type CreateProfileAuditBatchInput = {
  userId: string;
  action: ProfileAuditAction;
  changes: Array<{
    field: string;
    oldValue?: ProfileAuditValue;
    newValue?: ProfileAuditValue;
  }>;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export type ProfileAuditRecord = {
  id: string;
  userId: string;
  action: ProfileAuditAction;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
};

function normalizeAuditValue(
  value: ProfileAuditValue,
): string | null {
  if (value === undefined || value === null) {
    return null;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "string") {
    return value;
  }

  if (
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function normalizeNullableText(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim();

  return normalized.length > 0 ? normalized : null;
}

export function buildProfileAuditData(
  input: CreateProfileAuditInput,
) {
  return {
    userId: input.userId,
    action: input.action,
    field: input.field,
    oldValue: normalizeAuditValue(input.oldValue),
    newValue: normalizeAuditValue(input.newValue),
    ipAddress: normalizeNullableText(input.ipAddress),
    userAgent: normalizeNullableText(input.userAgent),
  };
}

export async function createProfileAuditLog(
  input: CreateProfileAuditInput,
  client: ProfileAuditClient = prisma,
): Promise<ProfileAuditRecord> {
  const audit = await client.profileAuditLog.create({
    data: buildProfileAuditData(input),
    select: {
      id: true,
      userId: true,
      action: true,
      field: true,
      oldValue: true,
      newValue: true,
      ipAddress: true,
      userAgent: true,
      createdAt: true,
    },
  });

  return {
    ...audit,
    action: audit.action as ProfileAuditAction,
  };
}

export async function createProfileAuditLogs(
  input: CreateProfileAuditBatchInput,
  client: ProfileAuditClient = prisma,
): Promise<number> {
  if (input.changes.length === 0) {
    return 0;
  }

  const result = await client.profileAuditLog.createMany({
    data: input.changes.map((change) =>
      buildProfileAuditData({
        userId: input.userId,
        action: input.action,
        field: change.field,
        oldValue: change.oldValue,
        newValue: change.newValue,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      }),
    ),
  });

  return result.count;
}

export async function recordContactAudit({
  userId,
  field,
  oldValue,
  newValue,
  ipAddress,
  userAgent,
  client = prisma,
}: {
  userId: string;
  field: "email" | "phone" | "phoneCountryCode";
  oldValue?: ProfileAuditValue;
  newValue?: ProfileAuditValue;
  ipAddress?: string | null;
  userAgent?: string | null;
  client?: ProfileAuditClient;
}): Promise<ProfileAuditRecord> {
  return createProfileAuditLog(
    {
      userId,
      action: "CONTACT_UPDATED",
      field,
      oldValue,
      newValue,
      ipAddress,
      userAgent,
    },
    client,
  );
}

export async function recordAddressAudit({
  userId,
  oldValue,
  newValue,
  ipAddress,
  userAgent,
  client = prisma,
}: {
  userId: string;
  oldValue?: ProfileAuditValue;
  newValue?: ProfileAuditValue;
  ipAddress?: string | null;
  userAgent?: string | null;
  client?: ProfileAuditClient;
}): Promise<ProfileAuditRecord> {
  return createProfileAuditLog(
    {
      userId,
      action: "ADDRESS_UPDATED",
      field: "residentialAddress",
      oldValue,
      newValue,
      ipAddress,
      userAgent,
    },
    client,
  );
}

export async function recordPasswordAudit({
  userId,
  ipAddress,
  userAgent,
  client = prisma,
}: {
  userId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  client?: ProfileAuditClient;
}): Promise<ProfileAuditRecord> {
  return createProfileAuditLog(
    {
      userId,
      action: "PASSWORD_CHANGED",
      field: "password",
      oldValue: null,
      newValue: null,
      ipAddress,
      userAgent,
    },
    client,
  );
}

export async function recordEmailVerifiedAudit({
  userId,
  email,
  ipAddress,
  userAgent,
  client = prisma,
}: {
  userId: string;
  email: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  client?: ProfileAuditClient;
}): Promise<ProfileAuditRecord> {
  return createProfileAuditLog(
    {
      userId,
      action: "EMAIL_VERIFIED",
      field: "emailVerifiedAt",
      oldValue: null,
      newValue: email,
      ipAddress,
      userAgent,
    },
    client,
  );
}

export async function recordPhoneVerifiedAudit({
  userId,
  phone,
  ipAddress,
  userAgent,
  client = prisma,
}: {
  userId: string;
  phone: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  client?: ProfileAuditClient;
}): Promise<ProfileAuditRecord> {
  return createProfileAuditLog(
    {
      userId,
      action: "PHONE_VERIFIED",
      field: "phoneVerifiedAt",
      oldValue: null,
      newValue: phone,
      ipAddress,
      userAgent,
    },
    client,
  );
}

export async function listProfileAuditLogs({
  userId,
  limit = 50,
  cursor,
}: {
  userId: string;
  limit?: number;
  cursor?: string;
}): Promise<{
  items: ProfileAuditRecord[];
  nextCursor: string | null;
}> {
  const safeLimit = Math.min(Math.max(limit, 1), 100);

  const rows = await prisma.profileAuditLog.findMany({
    where: {
      userId,
    },
    orderBy: [
      {
        createdAt: "desc",
      },
      {
        id: "desc",
      },
    ],
    take: safeLimit + 1,
    ...(cursor
      ? {
          cursor: {
            id: cursor,
          },
          skip: 1,
        }
      : {}),
    select: {
      id: true,
      userId: true,
      action: true,
      field: true,
      oldValue: true,
      newValue: true,
      ipAddress: true,
      userAgent: true,
      createdAt: true,
    },
  });

  const hasMore = rows.length > safeLimit;
  const items = hasMore
    ? rows.slice(0, safeLimit)
    : rows;

  return {
    items: items.map((item) => ({
      ...item,
      action: item.action as ProfileAuditAction,
    })),
    nextCursor: hasMore
      ? items.at(-1)?.id ?? null
      : null,
  };
}

export function toProfileAuditContext(
  input: CreateProfileAuditInput,
): ProfileAuditContext {
  return {
    userId: input.userId,
    action: input.action,
    field: input.field,
    oldValue: normalizeAuditValue(input.oldValue),
    newValue: normalizeAuditValue(input.newValue),
    ipAddress: normalizeNullableText(input.ipAddress),
    userAgent: normalizeNullableText(input.userAgent),
  };
}