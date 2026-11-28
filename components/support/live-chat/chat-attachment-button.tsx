"use client";

import {
  LoaderCircle,
  Paperclip,
} from "lucide-react";
import {
  useRef,
  useState,
} from "react";

import {
  SUPPORT_ALLOWED_MIME_TYPES,
} from "@/lib/support/constants";
import type {
  SupportUploadResult,
} from "@/lib/support/types";
import {
  validateClientSupportUpload,
} from "@/lib/support/upload-client";

type ChatAttachmentButtonProps = {
  disabled?: boolean;
  onUploaded: (attachment: SupportUploadResult) => void;
};

type UploadResponse =
  | {
      success: true;
      attachment: SupportUploadResult;
    }
  | {
      success: false;
      message?: string;
    };

export default function ChatAttachmentButton({
  disabled = false,
  onUploaded,
}: ChatAttachmentButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) {
      return;
    }

    validateClientSupportUpload({
      name: file.name,
      type: file.type,
      size: file.size,
    });

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);

    try {
      const response = await fetch("/api/support/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
        cache: "no-store",
      });

      const payload = (await response.json().catch(() => null)) as
        | UploadResponse
        | null;

      if (
        !response.ok ||
        !payload ||
        payload.success !== true
      ) {
        throw new Error(
          payload && "message" in payload && payload.message
            ? payload.message
            : "The file could not be uploaded.",
        );
      }

      onUploaded(payload.attachment);
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={SUPPORT_ALLOWED_MIME_TYPES.join(",")}
        disabled={disabled || uploading}
        onChange={(event) =>
          void handleFile(event.target.files?.[0])
        }
        className="sr-only"
      />

      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        aria-label="Attach a file"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {uploading ? (
          <LoaderCircle
            className="size-5 animate-spin"
            aria-hidden="true"
          />
        ) : (
          <Paperclip className="size-5" aria-hidden="true" />
        )}
      </button>
    </>
  );
}
