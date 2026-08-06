"use client";

import {
  FileImage,
  FileText,
  LoaderCircle,
  Paperclip,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  useRef,
  useState,
} from "react";

import {
  SUPPORT_ALLOWED_MIME_TYPES,
  SUPPORT_MAX_ATTACHMENT_SIZE,
} from "@/lib/support/constants";
import type {
  SupportUploadResult,
} from "@/lib/support/types";
import {
  validateClientSupportUpload,
} from "@/lib/support/upload-client";

type SupportAttachmentFieldProps = {
  value: SupportUploadResult[];
  disabled?: boolean;
  maximumFiles?: number;
  onChange: (files: SupportUploadResult[]) => void;
};

type UploadSuccessResponse = {
  success: true;
  attachment: SupportUploadResult;
};

type UploadErrorResponse = {
  success: false;
  message?: string;
};

type UploadApiResponse =
  | UploadSuccessResponse
  | UploadErrorResponse;

function formatBytes(value: number): string {
  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`;
  }

  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function getUploadErrorMessage(
  payload: UploadApiResponse | null,
): string {
  if (
    payload &&
    payload.success === false &&
    typeof payload.message === "string" &&
    payload.message.trim().length > 0
  ) {
    return payload.message;
  }

  return "The attachment could not be uploaded.";
}

function AttachmentIcon({
  mimeType,
}: {
  mimeType: string;
}) {
  return mimeType.startsWith("image/") ? (
    <FileImage
      className="size-4"
      aria-hidden="true"
    />
  ) : (
    <FileText
      className="size-4"
      aria-hidden="true"
    />
  );
}

export default function SupportAttachmentField({
  value,
  disabled = false,
  maximumFiles = 5,
  onChange,
}: SupportAttachmentFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(
    null,
  );

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(
    null,
  );

  async function uploadFile(
    file: File,
  ): Promise<SupportUploadResult> {
    validateClientSupportUpload({
      name: file.name,
      type: file.type,
      size: file.size,
    });

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
      "/api/support/upload",
      {
        method: "POST",
        body: formData,
        credentials: "include",
        cache: "no-store",
      },
    );

    const payload = (await response
      .json()
      .catch(() => null)) as
      | UploadApiResponse
      | null;

    if (!response.ok) {
      throw new Error(
        getUploadErrorMessage(payload),
      );
    }

    if (!payload) {
      throw new Error(
        "The support server returned an empty response.",
      );
    }

    if (payload.success === false) {
      throw new Error(
        getUploadErrorMessage(payload),
      );
    }

    return payload.attachment;
  }

  async function handleFiles(
    selectedFiles: FileList | null,
  ): Promise<void> {
    if (
      !selectedFiles ||
      selectedFiles.length === 0
    ) {
      return;
    }

    const remaining = maximumFiles - value.length;

    if (remaining <= 0) {
      setError(
        `You can attach a maximum of ${maximumFiles} files.`,
      );
      return;
    }

    const selected = Array.from(
      selectedFiles,
    );

    if (selected.length > remaining) {
      setError(
        `Only ${remaining} more file${
          remaining === 1 ? "" : "s"
        } can be attached.`,
      );
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const uploadedFiles =
        await Promise.all(
          selected.map((file) =>
            uploadFile(file),
          ),
        );

      onChange([
        ...value,
        ...uploadedFiles,
      ]);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The attachment could not be uploaded.",
      );
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  function removeAttachment(
    attachmentId: string,
  ): void {
    onChange(
      value.filter(
        (attachment) =>
          attachment.id !== attachmentId,
      ),
    );
  }

  const fileInputDisabled =
    disabled ||
    uploading ||
    value.length >= maximumFiles;

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label
          htmlFor="support-attachments"
          className="text-sm font-semibold text-slate-800"
        >
          Attachment
        </label>

        <span className="text-xs text-slate-400">
          Optional · {value.length}/{maximumFiles}
        </span>
      </div>

      <input
        id="support-attachments"
        ref={inputRef}
        type="file"
        multiple
        disabled={fileInputDisabled}
        accept={SUPPORT_ALLOWED_MIME_TYPES.join(
          ",",
        )}
        onChange={(event) => {
          void handleFiles(
            event.target.files,
          );
        }}
        className="sr-only"
      />

      <button
        type="button"
        disabled={fileInputDisabled}
        onClick={() =>
          inputRef.current?.click()
        }
        aria-describedby="support-attachment-help"
        className="mt-2 flex min-h-28 w-full flex-col items-center justify-center rounded-[20px] border border-dashed border-slate-300 bg-slate-50 px-5 py-5 text-center transition hover:border-violet-300 hover:bg-violet-50/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {uploading ? (
          <LoaderCircle
            className="size-6 animate-spin text-violet-600"
            aria-hidden="true"
          />
        ) : (
          <UploadCloud
            className="size-6 text-violet-600"
            aria-hidden="true"
          />
        )}

        <span className="mt-2 text-sm font-bold text-slate-800">
          {uploading
            ? "Uploading attachment..."
            : "Upload JPG, PNG or PDF"}
        </span>

        <span className="mt-1 text-xs text-slate-500">
          Maximum size:{" "}
          {formatBytes(
            SUPPORT_MAX_ATTACHMENT_SIZE,
          )}
        </span>
      </button>

      {value.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {value.map((attachment) => (
            <li
              key={attachment.id}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3"
            >
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <AttachmentIcon
                  mimeType={
                    attachment.mimeType
                  }
                />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {attachment.fileName}
                </p>

                <p className="mt-0.5 text-xs text-slate-400">
                  {formatBytes(
                    attachment.size,
                  )}
                </p>
              </div>

              <button
                type="button"
                disabled={
                  disabled || uploading
                }
                onClick={() =>
                  removeAttachment(
                    attachment.id,
                  )
                }
                aria-label={`Remove ${attachment.fileName}`}
                className="inline-flex size-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2
                  className="size-4"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-2 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : null}

      <p
        id="support-attachment-help"
        className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500"
      >
        <Paperclip
          className="mt-0.5 size-3.5 shrink-0"
          aria-hidden="true"
        />
        Do not upload passwords, PINs,
        verification codes or recovery
        information.
      </p>
    </div>
  );
}