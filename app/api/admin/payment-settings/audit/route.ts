import {
  UserRole,
} from "@prisma/client";
import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  getAdminSession,
} from "@/lib/admin/get-admin-session";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type AuthorizedSuperAdmin = {
  authorized: true;
};

type UnauthorizedSuperAdmin = {
  authorized: false;
  response: NextResponse;
};

type SuperAdminAuthorization =
  | AuthorizedSuperAdmin
  | UnauthorizedSuperAdmin;

function json(
  body: Record<string, unknown>,
  status = 200,
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control":
        "no-store, max-age=0",
    },
  });
}

async function requireSuperAdmin(): Promise<SuperAdminAuthorization> {
  const sessionResult =
    await getAdminSession();

  if (!sessionResult.authenticated) {
    return {
      authorized: false,
      response: json(
        {
          success: false,
          code: "UNAUTHENTICATED",
          message:
            "An active administrator session is required.",
        },
        401,
      ),
    };
  }

  const adminUser =
    sessionResult.session.user;

  if (
    adminUser.role !==
    UserRole.SUPER_ADMIN
  ) {
    return {
      authorized: false,
      response: json(
        {
          success: false,
          code: "FORBIDDEN",
          message:
            "Only a Super Admin can view payment settings audit logs.",
        },
        403,
      ),
    };
  }

  return {
    authorized: true,
  };
}

function readMetadataString(
  metadata: unknown,
  key: string,
): string | null {
  if (
    typeof metadata !== "object" ||
    metadata === null ||
    Array.isArray(metadata)
  ) {
    return null;
  }

  const value = (
    metadata as Record<
      string,
      unknown
    >
  )[key];

  return typeof value === "string"
    ? value
    : null;
}

function toRecord(
  value: unknown,
): Record<string, unknown> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return {};
  }

  return value as Record<
    string,
    unknown
  >;
}

function changedFields(
  beforeData: unknown,
  afterData: unknown,
): string[] {
  const before =
    toRecord(beforeData);

  const after =
    toRecord(afterData);

  const keys = new Set([
    ...Object.keys(before),
    ...Object.keys(after),
  ]);

  return Array.from(keys).filter(
    (key) =>
      JSON.stringify(
        before[key],
      ) !==
      JSON.stringify(
        after[key],
      ),
  );
}

function getAuditLimit(
  request: NextRequest,
): number {
  const rawLimit =
    request.nextUrl.searchParams.get(
      "limit",
    );

  if (!rawLimit) {
    return 30;
  }

  const parsedLimit =
    Number(rawLimit);

  if (
    !Number.isFinite(parsedLimit)
  ) {
    return 30;
  }

  return Math.min(
    100,
    Math.max(
      1,
      Math.trunc(parsedLimit),
    ),
  );
}

export async function GET(
  request: NextRequest,
): Promise<Response> {
  try {
    const authorization =
      await requireSuperAdmin();

    if (
      !authorization.authorized
    ) {
      return authorization.response;
    }

    const limit =
      getAuditLimit(request);

    const logs =
      await prisma.auditLog.findMany({
        where: {
          action:
            "DEPOSIT_PAYMENT_SETTINGS_UPDATED",

          entityType:
            "PaymentMethod",
        },

        orderBy: {
          createdAt: "desc",
        },

        take: limit,

        select: {
          id: true,
          entityId: true,
          ipAddress: true,
          userAgent: true,
          beforeData: true,
          afterData: true,
          metadata: true,
          createdAt: true,

          actor: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              role: true,
            },
          },
        },
      });

    const audit = logs.map(
      (log) => {
        const method =
          readMetadataString(
            log.metadata,
            "method",
          );

        const code =
          readMetadataString(
            log.metadata,
            "code",
          );

        const reason =
          readMetadataString(
            log.metadata,
            "reason",
          );

        return {
          id: log.id,
          entityId: log.entityId,

          method,
          code,
          reason,

          administrator:
            log.actor
              ? {
                  id:
                    log.actor.id,

                  fullName:
                    `${log.actor.firstName} ${log.actor.lastName}`.trim(),

                  email:
                    log.actor.email,

                  role:
                    log.actor.role,
                }
              : null,

          changedFields:
            changedFields(
              log.beforeData,
              log.afterData,
            ),

          beforeData:
            log.beforeData,

          afterData:
            log.afterData,

          ipAddress:
            log.ipAddress,

          userAgent:
            log.userAgent,

          createdAt:
            log.createdAt.toISOString(),
        };
      },
    );

    return json({
      success: true,
      audit,
      pagination: {
        limit,
        count: audit.length,
      },
    });
  } catch (error: unknown) {
    console.error(
      "[ADMIN_PAYMENT_SETTINGS_AUDIT_GET_ERROR]",
      error,
    );

    return json(
      {
        success: false,
        code: "INTERNAL_ERROR",
        message:
          "Payment settings audit logs could not be loaded.",
      },
      500,
    );
  }
}