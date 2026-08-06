import {
  extname,
} from "node:path";
import {
  randomUUID,
} from "node:crypto";

import {
  SUPPORT_ALLOWED_EXTENSIONS,
  SUPPORT_ALLOWED_MIME_TYPES,
  SUPPORT_MAX_ATTACHMENT_SIZE,
} from "@/lib/support/constants";
import { SupportError } from "@/lib/support/types";

export type SupportUploadFile = {
  name: string;
  type: string;
  size: number;
};

export function validateSupportUpload(
  file: SupportUploadFile,
): void {
  const extension = extname(file.name).toLowerCase();

  if (
    !SUPPORT_ALLOWED_MIME_TYPES.includes(
      file.type as (typeof SUPPORT_ALLOWED_MIME_TYPES)[number],
    )
  ) {
    throw new SupportError(
      "UNSUPPORTED_FILE_TYPE",
      "Only JPG, PNG and PDF files are allowed.",
      415,
    );
  }

  if (
    !SUPPORT_ALLOWED_EXTENSIONS.includes(
      extension as (typeof SUPPORT_ALLOWED_EXTENSIONS)[number],
    )
  ) {
    throw new SupportError(
      "UNSUPPORTED_FILE_TYPE",
      "The file extension is not allowed.",
      415,
    );
  }

  if (file.size > SUPPORT_MAX_ATTACHMENT_SIZE) {
    throw new SupportError(
      "FILE_TOO_LARGE",
      "The maximum file size is 10 MB.",
      413,
    );
  }
}

export function createSupportStoragePath({
  userId,
  fileName,
}: {
  userId: string;
  fileName: string;
}): string {
  const extension = extname(fileName).toLowerCase();

  return `support/${userId}/${new Date()
    .toISOString()
    .slice(0, 10)}/${randomUUID()}${extension}`;
}
