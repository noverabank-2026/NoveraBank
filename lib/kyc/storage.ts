import { createHash, randomUUID } from "node:crypto";

import type { KycStorageUpload } from "@/lib/kyc/types";

export const KYC_STORAGE_BUCKET =
  process.env.SUPABASE_KYC_BUCKET?.trim() || "kyc-documents";

export const MAX_IDENTITY_DOCUMENT_SIZE = 10 * 1024 * 1024;
export const MAX_SELFIE_SIZE = 8 * 1024 * 1024;

export const IDENTITY_DOCUMENT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const SELFIE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export class KycStorageError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status = 500) {
    super(message);
    this.name = "KycStorageError";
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
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();

  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!projectUrl || !serviceRoleKey) {
    throw new KycStorageError(
      "STORAGE_NOT_CONFIGURED",
      "Secure KYC storage is not configured.",
    );
  }

  return {
    projectUrl: projectUrl.replace(/\/+$/, ""),
    serviceRoleKey,
  };
}

function encodeStoragePath(path: string): string {
  return encodeURIComponent(path).replaceAll("%2F", "/");
}

export function sanitizeKycFileName(fileName: string): string {
  const sanitized = fileName
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 180);

  return sanitized || `kyc-file-${Date.now()}`;
}

function getFileExtension(fileName: string): string {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

export function validateKycFile({
  file,
  maximumSize,
  acceptedMimeTypes,
  acceptedExtensions,
}: {
  file: File;
  maximumSize: number;
  acceptedMimeTypes: readonly string[];
  acceptedExtensions: readonly string[];
}): void {
  if (!(file instanceof File) || file.size <= 0) {
    throw new KycStorageError(
      "INVALID_FILE",
      "The selected file is empty or invalid.",
      400,
    );
  }

  if (file.size > maximumSize) {
    throw new KycStorageError(
      "FILE_TOO_LARGE",
      `The file must not exceed ${Math.round(
        maximumSize / 1024 / 1024,
      )} MB.`,
      413,
    );
  }

  if (!acceptedMimeTypes.includes(file.type)) {
    throw new KycStorageError(
      "UNSUPPORTED_FILE_TYPE",
      "The selected file format is not supported.",
      415,
    );
  }

  if (!acceptedExtensions.includes(getFileExtension(file.name))) {
    throw new KycStorageError(
      "UNSUPPORTED_FILE_EXTENSION",
      "The selected file extension is not supported.",
      415,
    );
  }
}

export async function uploadPrivateKycFile({
  userId,
  category,
  file,
}: {
  userId: string;
  category: "documents" | "selfies";
  file: File;
}): Promise<KycStorageUpload> {
  const { projectUrl, serviceRoleKey } =
    getStorageConfiguration();

  const fileName = sanitizeKycFileName(file.name);
  const path = `${userId}/${category}/${Date.now()}-${randomUUID()}-${fileName}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const checksum = createHash("sha256")
    .update(buffer)
    .digest("hex");

  const response = await fetch(
    `${projectUrl}/storage/v1/object/${KYC_STORAGE_BUCKET}/${encodeStoragePath(
      path,
    )}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        "Content-Type": file.type,
        "Cache-Control": "private, no-store, max-age=0",
        "x-upsert": "false",
      },
      body: buffer,
      cache: "no-store",
    },
  );

  if (!response.ok) {
    console.error(
      "[KYC_STORAGE_UPLOAD_ERROR]",
      response.status,
      await response.text(),
    );

    throw new KycStorageError(
      "STORAGE_UPLOAD_FAILED",
      "The file could not be stored securely.",
      502,
    );
  }

  return {
    path,
    fileName,
    mimeType: file.type,
    fileSize: file.size,
    checksum,
  };
}

export async function deletePrivateKycFile(
  path: string | null | undefined,
): Promise<void> {
  if (!path) {
    return;
  }

  const { projectUrl, serviceRoleKey } =
    getStorageConfiguration();

  const response = await fetch(
    `${projectUrl}/storage/v1/object/${KYC_STORAGE_BUCKET}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prefixes: [path],
      }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    console.error(
      "[KYC_STORAGE_DELETE_ERROR]",
      response.status,
      await response.text(),
    );
  }
}

export async function createPrivateKycSignedUrl(
  path: string | null | undefined,
  expiresInSeconds = 300,
): Promise<string | null> {
  if (!path) {
    return null;
  }

  const { projectUrl, serviceRoleKey } =
    getStorageConfiguration();

  const response = await fetch(
    `${projectUrl}/storage/v1/object/sign/${KYC_STORAGE_BUCKET}/${encodeStoragePath(
      path,
    )}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        expiresIn: expiresInSeconds,
      }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    console.error(
      "[KYC_SIGNED_URL_ERROR]",
      response.status,
      await response.text(),
    );

    return null;
  }

  const payload = (await response.json()) as {
    signedURL?: string;
    signedUrl?: string;
  };

  const signedPath = payload.signedURL ?? payload.signedUrl;

  if (!signedPath) {
    return null;
  }

  return signedPath.startsWith("http")
    ? signedPath
    : `${projectUrl}/storage/v1${signedPath}`;
}
