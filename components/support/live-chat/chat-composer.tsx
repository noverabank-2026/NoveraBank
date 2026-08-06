"use client";

import {
  AlertCircle,
  LoaderCircle,
  Send,
} from "lucide-react";
import {
  useState,
} from "react";

import ChatAttachmentButton from "@/components/support/live-chat/chat-attachment-button";
import ChatAttachmentPreview from "@/components/support/live-chat/chat-attachment-preview";
import type {
  SupportUploadResult,
} from "@/lib/support/types";

type ChatComposerProps = {
  disabled?: boolean;
  sending?: boolean;
  onSend: (input: {
    body: string;
    attachmentIds: string[];
  }) => Promise<void> | void;
};

export default function ChatComposer({
  disabled = false,
  sending = false,
  onSend,
}: ChatComposerProps) {
  const [body, setBody] = useState("");
  const [attachments, setAttachments] = useState<
    SupportUploadResult[]
  >([]);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const normalizedBody = body.trim();

    if (!normalizedBody) {
      setError("Enter a message.");
      return;
    }

    setError(null);

    try {
      await onSend({
        body: normalizedBody,
        attachmentIds: attachments.map(
          (attachment) => attachment.id,
        ),
      });

      setBody("");
      setAttachments([]);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The message could not be sent.",
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-slate-200 bg-white p-3 sm:p-4"
    >
      {attachments.length > 0 ? (
        <div className="mb-3 space-y-2">
          {attachments.map((attachment) => (
            <ChatAttachmentPreview
              key={attachment.id}
              attachment={attachment}
              disabled={disabled || sending}
              onRemove={(id) =>
                setAttachments((current) =>
                  current.filter((item) => item.id !== id),
                )
              }
            />
          ))}
        </div>
      ) : null}

      {error ? (
        <div className="mb-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </div>
      ) : null}

      <div className="flex items-end gap-2">
        <ChatAttachmentButton
          disabled={disabled || sending}
          onUploaded={(attachment) =>
            setAttachments((current) => [
              ...current,
              attachment,
            ])
          }
        />

        <textarea
          value={body}
          rows={1}
          maxLength={5_000}
          disabled={disabled || sending}
          onChange={(event) => setBody(event.target.value)}
          placeholder={
            disabled
              ? "Live chat is unavailable"
              : "Type a message..."
          }
          className="min-h-11 max-h-32 flex-1 resize-y rounded-2xl border border-slate-200 px-4 py-3 text-sm leading-5 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-50"
        />

        <button
          type="submit"
          disabled={
            disabled ||
            sending ||
            body.trim().length === 0
          }
          aria-label="Send message"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? (
            <LoaderCircle
              className="size-5 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <Send className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </form>
  );
}
