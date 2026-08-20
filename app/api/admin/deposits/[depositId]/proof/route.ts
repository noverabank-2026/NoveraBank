import {
  NextRequest,
  NextResponse,
} from "next/server";
import { ZodError } from "zod";

import {
  parseAdminDepositId,
} from "@/lib/admin/deposits/validation";
import {
  requireAdmin,
} from "@/lib/admin/require-admin";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 60;

const RESPONSE_HEADERS = {
  "Cache-Control":
    "private, no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "no-referrer",
} satisfies HeadersInit;

const DEFAULT_PROOF_BUCKET =
  "deposit-proofs";

const ALLOWED_MIME_TYPES =
  new Set<string>([
    "image/jpeg",
    "image/png",
    "application/pdf",
  ]);

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type RouteContext = {
  params: Promise<{
    depositId: string;
  }>;
};

type ApiErrorPayload = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

type DepositProofMetadata = {
  storagePath: string;
  fileName: string | null;
  mimeType: string | null;
};

type StorageLocation = {
  bucket: string;
  objectPath: string;
};

function createErrorResponse(
  status: number,
  code: string,
  message: string,
  details?: unknown,
): NextResponse<ApiErrorPayload> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details !== undefined
          ? {
              details,
            }
          : {}),
      },
    },
    {
      status,
      headers: RESPONSE_HEADERS,
    },
  );
}

function isObject(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function readNonEmptyString(
  value: unknown,
): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized =
    value.trim();

  return normalized.length > 0
    ? normalized
    : null;
}

function isUuid(
  value: string,
): boolean {
  return UUID_PATTERN.test(value);
}

function normalizeDepositIdentifier(
  value: string | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const normalized =
    value.trim();

  if (
    normalized.length < 5 ||
    normalized.length > 191
  ) {
    return null;
  }

  return normalized;
}

function extractProofMetadata(
  metadata: unknown,
): DepositProofMetadata | null {
  if (!isObject(metadata)) {
    return null;
  }

  const proof =
    isObject(metadata.proof)
      ? metadata.proof
      : null;

  if (!proof) {
    return null;
  }

  const storagePath =
    readNonEmptyString(
      proof.storagePath,
    );

  if (!storagePath) {
    return null;
  }

  return {
    storagePath,

    fileName:
      readNonEmptyString(
        proof.fileName,
      ),

    mimeType:
      readNonEmptyString(
        proof.mimeType,
      ),
  };
}

function sanitizeFileName(
  value: string,
): string {
  const normalized =
    value
      .replace(
        /[\r\n"]/g,
        "",
      )
      .replace(
        /[^\p{L}\p{N}._ -]/gu,
        "_",
      )
      .trim();

  return (
    normalized ||
    "deposit-proof"
  );
}

function encodeStoragePath(
  value: string,
): string {
  return value
    .split("/")
    .filter(Boolean)
    .map((segment) =>
      encodeURIComponent(
        segment,
      ),
    )
    .join("/");
}

function normalizeStorageLocation(
  storagePath: string,
): StorageLocation {
  const normalizedPath =
    storagePath
      .trim()
      .replace(/^\/+/, "")
      .replace(/\/+/g, "/");

  if (
    !normalizedPath ||
    normalizedPath.includes(
      "..",
    )
  ) {
    throw new Error(
      "The payment proof storage path is invalid.",
    );
  }

  const configuredBucket = (
    process.env
      .DEPOSIT_PROOFS_STORAGE_BUCKET ??
    process.env
      .NEXT_PUBLIC_DEPOSIT_PROOFS_STORAGE_BUCKET ??
    DEFAULT_PROOF_BUCKET
  ).trim();

  if (!configuredBucket) {
    throw new Error(
      "The payment proof storage bucket is not configured.",
    );
  }

  if (
    normalizedPath.startsWith(
      `${configuredBucket}/`,
    )
  ) {
    const objectPath =
      normalizedPath.slice(
        configuredBucket.length +
          1,
      );

    if (!objectPath) {
      throw new Error(
        "The payment proof object path is missing.",
      );
    }

    return {
      bucket:
        configuredBucket,
      objectPath,
    };
  }

  return {
    bucket:
      configuredBucket,
    objectPath:
      normalizedPath,
  };
}

function getSupabaseConfiguration(): {
  url: string;
  serviceRoleKey: string;
} {
  const url = (
    process.env.SUPABASE_URL ??
    process.env
      .NEXT_PUBLIC_SUPABASE_URL ??
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  const serviceRoleKey = (
    process.env
      .SUPABASE_SERVICE_ROLE_KEY ??
    ""
  ).trim();

  if (!url) {
    throw new Error(
      "SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL is not configured.",
    );
  }

  if (!serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not configured.",
    );
  }

  return {
    url,
    serviceRoleKey,
  };
}

async function downloadPrivateProof({
  bucket,
  objectPath,
}: StorageLocation): Promise<Response> {
  const {
    url,
    serviceRoleKey,
  } =
    getSupabaseConfiguration();

  const storageUrl =
    `${url}/storage/v1/object/authenticated/` +
    `${encodeURIComponent(
      bucket,
    )}/` +
    encodeStoragePath(
      objectPath,
    );

  return fetch(
    storageUrl,
    {
      method: "GET",
      cache: "no-store",

      headers: {
        Authorization:
          `Bearer ${serviceRoleKey}`,

        apikey:
          serviceRoleKey,
      },
    },
  );
}

function normalizeMimeType(
  value: string | null,
): string | null {
  if (!value) {
    return null;
  }

  const normalized =
    value
      .split(";")[0]
      ?.trim()
      .toLowerCase() ??
    null;

  return normalized || null;
}

function resolveMimeType({
  storedMimeType,
  responseMimeType,
}: {
  storedMimeType: string | null;
  responseMimeType: string | null;
}): string {
  const normalizedStoredMimeType =
    normalizeMimeType(
      storedMimeType,
    );

  if (
    normalizedStoredMimeType &&
    ALLOWED_MIME_TYPES.has(
      normalizedStoredMimeType,
    )
  ) {
    return normalizedStoredMimeType;
  }

  const normalizedResponseMimeType =
    normalizeMimeType(
      responseMimeType,
    );

  if (
    normalizedResponseMimeType &&
    ALLOWED_MIME_TYPES.has(
      normalizedResponseMimeType,
    )
  ) {
    return normalizedResponseMimeType;
  }

  return "application/octet-stream";
}

function resolveFileName({
  storedFileName,
  objectPath,
  mimeType,
}: {
  storedFileName: string | null;
  objectPath: string;
  mimeType: string;
}): string {
  const objectFileName =
    objectPath
      .split("/")
      .filter(Boolean)
      .at(-1) ?? "";

  const candidate =
    storedFileName ??
    objectFileName ??
    "deposit-proof";

  const safeName =
    sanitizeFileName(
      candidate,
    );

  if (safeName.includes(".")) {
    return safeName;
  }

  switch (mimeType) {
    case "image/jpeg":
      return `${safeName}.jpg`;

    case "image/png":
      return `${safeName}.png`;

    case "application/pdf":
      return `${safeName}.pdf`;

    default:
      return safeName;
  }
}

export async function GET(
  _request: NextRequest,
  context: RouteContext,
): Promise<Response> {
  try {
    await requireAdmin({
      permissions: [
        "ADMIN_DASHBOARD_VIEW",
      ],
      requireAllPermissions: true,
      loginRedirect:
        "/admin/login",
      forbiddenRedirect:
        "/admin/login?error=access-denied",
    });

    const {
      depositId:
        rawDepositId,
    } = await context.params;

    const normalizedDepositId =
      normalizeDepositIdentifier(
        rawDepositId,
      );

    if (!normalizedDepositId) {
      return createErrorResponse(
        400,
        "INVALID_DEPOSIT_ID",
        "The deposit identifier is invalid.",
      );
    }

    const depositId =
      parseAdminDepositId(
        normalizedDepositId,
      );

    const deposit =
      await prisma.deposit.findFirst({
        where:
          isUuid(depositId)
            ? {
                OR: [
                  {
                    publicId:
                      depositId,
                  },
                  {
                    reference:
                      depositId,
                  },
                ],
              }
            : {
                OR: [
                  {
                    id:
                      depositId,
                  },
                  {
                    reference:
                      depositId,
                  },
                ],
              },

        select: {
          id: true,
          publicId: true,
          reference: true,
          metadata: true,
        },
      });

    if (!deposit) {
      return createErrorResponse(
        404,
        "DEPOSIT_NOT_FOUND",
        "The requested deposit was not found.",
      );
    }

    const proof =
      extractProofMetadata(
        deposit.metadata,
      );

    if (!proof) {
      return createErrorResponse(
        404,
        "DEPOSIT_PROOF_NOT_FOUND",
        "No payment proof is available for this deposit.",
      );
    }

    let location:
      StorageLocation;

    try {
      location =
        normalizeStorageLocation(
          proof.storagePath,
        );
    } catch (error: unknown) {
      return createErrorResponse(
        422,
        "INVALID_DEPOSIT_PROOF_PATH",
        error instanceof Error
          ? error.message
          : "The payment proof storage path is invalid.",
      );
    }

    const storageResponse =
      await downloadPrivateProof(
        location,
      );

    if (!storageResponse.ok) {
      const storageError =
        await storageResponse
          .text()
          .catch(() => "");

      console.error(
        "[ADMIN_DEPOSIT_PROOF_STORAGE_ERROR]",
        {
          depositId:
            deposit.id,

          publicId:
            deposit.publicId,

          reference:
            deposit.reference,

          bucket:
            location.bucket,

          objectPath:
            location.objectPath,

          status:
            storageResponse.status,

          storageError:
            storageError.slice(
              0,
              1_000,
            ),
        },
      );

      if (
        storageResponse.status ===
        404
      ) {
        return createErrorResponse(
          404,
          "DEPOSIT_PROOF_FILE_NOT_FOUND",
          "The payment proof file could not be found in secure storage.",
        );
      }

      if (
        storageResponse.status ===
          401 ||
        storageResponse.status ===
          403
      ) {
        return createErrorResponse(
          502,
          "DEPOSIT_PROOF_STORAGE_ACCESS_DENIED",
          "Secure storage refused access to the payment proof.",
        );
      }

      return createErrorResponse(
        502,
        "DEPOSIT_PROOF_STORAGE_UNAVAILABLE",
        "The payment proof could not be loaded from secure storage.",
      );
    }

    const fileBuffer =
      await storageResponse.arrayBuffer();

    if (
      fileBuffer.byteLength ===
      0
    ) {
      return createErrorResponse(
        422,
        "EMPTY_DEPOSIT_PROOF_FILE",
        "The payment proof file is empty.",
      );
    }

    const responseMimeType =
      storageResponse.headers.get(
        "content-type",
      );

    const mimeType =
      resolveMimeType({
        storedMimeType:
          proof.mimeType,
        responseMimeType,
      });

    const fileName =
      resolveFileName({
        storedFileName:
          proof.fileName,
        objectPath:
          location.objectPath,
        mimeType,
      });

    return new Response(
      fileBuffer,
      {
        status: 200,

        headers: {
          ...RESPONSE_HEADERS,

          "Content-Type":
            mimeType,

          "Content-Length":
            String(
              fileBuffer.byteLength,
            ),

          "Content-Disposition":
            `inline; filename="${fileName}"`,

          "Accept-Ranges":
            "none",
        },
      },
    );
  } catch (error: unknown) {
    if (
      error instanceof
      ZodError
    ) {
      return createErrorResponse(
        400,
        "INVALID_DEPOSIT_ID",
        "The deposit identifier is invalid.",
        error.flatten()
          .fieldErrors,
      );
    }

    console.error(
      "[ADMIN_DEPOSIT_PROOF_API_ERROR]",
      error instanceof Error
        ? {
            name:
              error.name,

            message:
              error.message,

            stack:
              process.env
                .NODE_ENV ===
              "development"
                ? error.stack
                : undefined,
          }
        : error,
    );

    return createErrorResponse(
      500,
      "ADMIN_DEPOSIT_PROOF_FETCH_FAILED",
      "Unable to load the payment proof.",
    );
  }
}