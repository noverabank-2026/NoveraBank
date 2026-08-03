import {
  createHash,
  randomUUID,
} from "node:crypto";

export const DEPOSIT_PROOF_STORAGE_BUCKET =
  process.env
    .SUPABASE_DEPOSIT_PROOF_BUCKET
    ?.trim() ||
  "deposit-proofs";

export const MAX_DEPOSIT_PROOF_SIZE =
  5 * 1024 * 1024;

export const DEPOSIT_PROOF_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

export const DEPOSIT_PROOF_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "pdf",
] as const;

export type DepositProofStorageUpload = {
  path: string;
  fileName: string;
  mimeType:
    | "image/jpeg"
    | "image/png"
    | "application/pdf";
  fileSizeBytes: number;
  checksum: string;
};

export class DepositStorageError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(
    code: string,
    message: string,
    status = 500,
  ) {
    super(message);

    this.name =
      "DepositStorageError";

    this.code = code;
    this.status = status;
  }
}

function getStorageConfiguration(): {
  projectUrl: string;
  serviceRoleKey: string;
} {
  const projectUrl =
    process.env.SUPABASE_URL?.trim() ||
    process.env
      .NEXT_PUBLIC_SUPABASE_URL
      ?.trim();

  const serviceRoleKey =
    process.env
      .SUPABASE_SERVICE_ROLE_KEY
      ?.trim();

  if (
    !projectUrl ||
    !serviceRoleKey
  ) {
    throw new DepositStorageError(
      "STORAGE_NOT_CONFIGURED",
      "Secure deposit proof storage is not configured.",
      500,
    );
  }

  return {
    projectUrl:
      projectUrl.replace(
        /\/+$/,
        "",
      ),

    serviceRoleKey,
  };
}

function encodeStoragePath(
  path: string,
): string {
  return encodeURIComponent(
    path,
  ).replaceAll("%2F", "/");
}

function getFileExtension(
  fileName: string,
): string {
  return (
    fileName
      .split(".")
      .pop()
      ?.trim()
      .toLowerCase() ?? ""
  );
}

export function sanitizeDepositProofFileName(
  fileName: string,
): string {
  const sanitized =
    fileName
      .normalize("NFKD")
      .replace(
        /[^\w.\- ]+/g,
        "",
      )
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(
        /^\.+/,
        "",
      )
      .slice(0, 180);

  return (
    sanitized ||
    `deposit-proof-${Date.now()}`
  );
}

export function validateDepositProofFile(
  file: File,
): void {
  if (
    !(file instanceof File) ||
    file.size <= 0
  ) {
    throw new DepositStorageError(
      "INVALID_FILE",
      "The selected payment proof file is empty or invalid.",
      400,
    );
  }

  if (
    file.size >
    MAX_DEPOSIT_PROOF_SIZE
  ) {
    throw new DepositStorageError(
      "FILE_TOO_LARGE",
      "The payment proof file must not exceed 5 MB.",
      413,
    );
  }

  if (
    !DEPOSIT_PROOF_MIME_TYPES.includes(
      file.type as
        (typeof DEPOSIT_PROOF_MIME_TYPES)[number],
    )
  ) {
    throw new DepositStorageError(
      "UNSUPPORTED_FILE_TYPE",
      "Only JPG, PNG and PDF payment proofs are supported.",
      415,
    );
  }

  const extension =
    getFileExtension(
      file.name,
    );

  if (
    !DEPOSIT_PROOF_EXTENSIONS.includes(
      extension as
        (typeof DEPOSIT_PROOF_EXTENSIONS)[number],
    )
  ) {
    throw new DepositStorageError(
      "UNSUPPORTED_FILE_EXTENSION",
      "Only .jpg, .jpeg, .png and .pdf files are supported.",
      415,
    );
  }
}

export async function uploadPrivateDepositProof({
  userId,
  depositPublicId,
  file,
}: {
  userId: string;
  depositPublicId: string;
  file: File;
}): Promise<DepositProofStorageUpload> {
  validateDepositProofFile(
    file,
  );

  const {
    projectUrl,
    serviceRoleKey,
  } =
    getStorageConfiguration();

  const fileName =
    sanitizeDepositProofFileName(
      file.name,
    );

  const path = [
    userId,
    depositPublicId,
    `${Date.now()}-${randomUUID()}-${fileName}`,
  ].join("/");

  const buffer =
    Buffer.from(
      await file.arrayBuffer(),
    );

  const checksum =
    createHash("sha256")
      .update(buffer)
      .digest("hex");

  const response =
    await fetch(
      `${projectUrl}/storage/v1/object/${DEPOSIT_PROOF_STORAGE_BUCKET}/${encodeStoragePath(
        path,
      )}`,
      {
        method: "POST",

        headers: {
          Authorization:
            `Bearer ${serviceRoleKey}`,

          apikey:
            serviceRoleKey,

          "Content-Type":
            file.type,

          "Cache-Control":
            "private, no-store, max-age=0",

          "x-upsert":
            "false",
        },

        body:
          buffer,

        cache:
          "no-store",
      },
    );

  if (!response.ok) {
    const responseText =
      await response
        .text()
        .catch(() => "");

    console.error(
      "[DEPOSIT_PROOF_STORAGE_UPLOAD_ERROR]",
      {
        status:
          response.status,

        response:
          responseText,

        bucket:
          DEPOSIT_PROOF_STORAGE_BUCKET,

        path,
      },
    );

    throw new DepositStorageError(
      "STORAGE_UPLOAD_FAILED",
      "The payment proof file could not be stored securely.",
      502,
    );
  }

  return {
    path,
    fileName,
    mimeType:
      file.type as DepositProofStorageUpload["mimeType"],
    fileSizeBytes:
      file.size,
    checksum,
  };
}

export async function deletePrivateDepositProof(
  path:
    | string
    | null
    | undefined,
): Promise<void> {
  if (!path) {
    return;
  }

  const {
    projectUrl,
    serviceRoleKey,
  } =
    getStorageConfiguration();

  const response =
    await fetch(
      `${projectUrl}/storage/v1/object/${DEPOSIT_PROOF_STORAGE_BUCKET}`,
      {
        method:
          "DELETE",

        headers: {
          Authorization:
            `Bearer ${serviceRoleKey}`,

          apikey:
            serviceRoleKey,

          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            prefixes: [
              path,
            ],
          }),

        cache:
          "no-store",
      },
    );

  if (!response.ok) {
    console.error(
      "[DEPOSIT_PROOF_STORAGE_DELETE_ERROR]",
      {
        status:
          response.status,

        response:
          await response
            .text()
            .catch(
              () => "",
            ),

        path,
      },
    );
  }
}

export async function createPrivateDepositProofSignedUrl(
  path:
    | string
    | null
    | undefined,
  expiresInSeconds = 300,
): Promise<string | null> {
  if (!path) {
    return null;
  }

  const {
    projectUrl,
    serviceRoleKey,
  } =
    getStorageConfiguration();

  const response =
    await fetch(
      `${projectUrl}/storage/v1/object/sign/${DEPOSIT_PROOF_STORAGE_BUCKET}/${encodeStoragePath(
        path,
      )}`,
      {
        method:
          "POST",

        headers: {
          Authorization:
            `Bearer ${serviceRoleKey}`,

          apikey:
            serviceRoleKey,

          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            expiresIn:
              expiresInSeconds,
          }),

        cache:
          "no-store",
      },
    );

  if (!response.ok) {
    console.error(
      "[DEPOSIT_PROOF_SIGNED_URL_ERROR]",
      {
        status:
          response.status,

        response:
          await response
            .text()
            .catch(
              () => "",
            ),

        path,
      },
    );

    return null;
  }

  const payload =
    (await response.json()) as {
      signedURL?: string;
      signedUrl?: string;
    };

  const signedPath =
    payload.signedURL ??
    payload.signedUrl;

  if (!signedPath) {
    return null;
  }

  return signedPath.startsWith(
    "http",
  )
    ? signedPath
    : `${projectUrl}/storage/v1${signedPath}`;
}