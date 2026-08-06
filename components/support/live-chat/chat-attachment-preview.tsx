"use client";

import {
  FileImage,
  FileText,
  X,
} from "lucide-react";

import type {
  SupportUploadResult,
} from "@/lib/support/types";

type ChatAttachmentPreviewProps = {
  attachment: SupportUploadResult;
  disabled?: boolean;
  onRemove: (id: string) => void;
};

function formatBytes(size: number): string {
  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ChatAttachmentPreview({
  attachment,
  disabled = false,
  onRemove,
}: ChatAttachmentPreviewProps) {
  const Icon = attachment.mimeType.startsWith("image/")
    ? FileImage
    : FileText;

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
        <Icon className="size-4" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">
          {attachment.fileName}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          {formatBytes(attachment.size)}
        </p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onRemove(attachment.id)}
        aria-label={`Remove ${attachment.fileName}`}
        className="inline-flex size-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
