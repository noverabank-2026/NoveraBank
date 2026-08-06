import {
  SUPPORT_ALLOWED_EXTENSIONS,
  SUPPORT_ALLOWED_MIME_TYPES,
  SUPPORT_MAX_ATTACHMENT_SIZE,
} from "@/lib/support/constants";
import { SupportError } from "@/lib/support/types";

export type ClientSupportUploadFile = {
  name: string;
  type: string;
  size: number;
};

function getFileExtension(fileName: string): string {
  const normalizedName = fileName.trim().toLowerCase();
  const lastDotIndex = normalizedName.lastIndexOf(".");

  if (
    lastDotIndex < 0 ||
    lastDotIndex === normalizedName.length - 1
  ) {
    return "";
  }

  return normalizedName.slice(lastDotIndex);
}

export function validateClientSupportUpload(
  file: ClientSupportUploadFile,
): void {
  const extension = getFileExtension(file.name);

  const mimeTypeAllowed =
    SUPPORT_ALLOWED_MIME_TYPES.includes(
      file.type as (typeof SUPPORT_ALLOWED_MIME_TYPES)[number],
    );

  if (!mimeTypeAllowed) {
    throw new SupportError(
      "UNSUPPORTED_FILE_TYPE",
      "Only JPG, PNG and PDF files are allowed.",
      415,
    );
  }

  const extensionAllowed =
    SUPPORT_ALLOWED_EXTENSIONS.includes(
      extension as (typeof SUPPORT_ALLOWED_EXTENSIONS)[number],
    );

  if (!extensionAllowed) {
    throw new SupportError(
      "UNSUPPORTED_FILE_TYPE",
      "The selected file extension is not allowed.",
      415,
    );
  }

  if (file.size <= 0) {
    throw new SupportError(
      "INVALID_FILE",
      "The selected file is empty.",
      422,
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