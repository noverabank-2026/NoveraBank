"use client";

import {
  Download,
  FileImage,
  FileText,
  Paperclip,
} from "lucide-react";

import type {
  SupportAttachmentDto,
} from "@/lib/support/types";

type SupportTicketAttachmentListProps = {
  attachments: SupportAttachmentDto[];
  title?: string;
  compact?: boolean;
};

function formatBytes(value: number): string {
  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`;
  }

  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export default function SupportTicketAttachmentList({
  attachments,
  title = "Attachments",
  compact = false,
}: SupportTicketAttachmentListProps) {
  if (attachments.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <Paperclip
          className="size-4 text-slate-500"
          aria-hidden="true"
        />
        <h3 className="text-sm font-bold text-slate-800">
          {title}
        </h3>
      </div>

      <ul className="space-y-2">
        {attachments.map((attachment) => {
          const isImage =
            attachment.mimeType.startsWith("image/");
          const Icon = isImage ? FileImage : FileText;

          return (
            <li
              key={attachment.id}
              className={[
                "flex items-center gap-3 rounded-2xl border border-slate-200 bg-white",
                compact ? "p-3" : "p-4",
              ].join(" ")}
            >
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <Icon
                  className="size-4"
                  aria-hidden="true"
                />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {attachment.fileName}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {formatBytes(attachment.size)}
                </p>
              </div>

              <a
                href={attachment.storagePath}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${attachment.fileName}`}
                className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
              >
                <Download
                  className="size-4"
                  aria-hidden="true"
                />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
