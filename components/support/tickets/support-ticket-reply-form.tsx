"use client";

import {
  AlertCircle,
  LoaderCircle,
  Send,
} from "lucide-react";
import { useState } from "react";

import SupportAttachmentField from "@/components/support/contact/support-attachment-field";
import type {
  SendSupportMessageInput,
  SupportMessageDto,
  SupportUploadResult,
} from "@/lib/support/types";
import {
  sendSupportMessageSchema,
} from "@/lib/support/validation";

type SupportTicketReplyFormProps = {
  ticketId: string;
  disabled?: boolean;
  onMessageSent?: (message: SupportMessageDto) => void;
};

type ReplySuccessResponse = {
  success: true;
  message: SupportMessageDto;
};

type ReplyErrorResponse = {
  success: false;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

type ReplyApiResponse =
  | ReplySuccessResponse
  | ReplyErrorResponse;

function getReplyErrorMessage(
  payload: ReplyApiResponse | null,
): string {
  if (
    payload &&
    payload.success === false &&
    typeof payload.message === "string" &&
    payload.message.trim().length > 0
  ) {
    return payload.message;
  }

  return "The reply could not be sent.";
}

export default function SupportTicketReplyForm({
  ticketId,
  disabled = false,
  onMessageSent,
}: SupportTicketReplyFormProps) {
  const [body, setBody] = useState("");
  const [attachments, setAttachments] = useState<
    SupportUploadResult[]
  >([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(
    null,
  );

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError(null);

    const input: SendSupportMessageInput = {
      body,
      attachmentIds: attachments.map(
        (attachment) => attachment.id,
      ),
    };

    const validation =
      sendSupportMessageSchema.safeParse(input);

    if (!validation.success) {
      setError(
        validation.error.flatten().fieldErrors.body?.[0] ??
          "Enter a valid message.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `/api/support/tickets/${encodeURIComponent(
          ticketId,
        )}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "include",
          cache: "no-store",
          body: JSON.stringify(validation.data),
        },
      );

      const payload = (await response
        .json()
        .catch(() => null)) as ReplyApiResponse | null;

      if (!response.ok) {
        throw new Error(
          getReplyErrorMessage(payload),
        );
      }

      if (!payload) {
        throw new Error(
          "The support server returned an empty response.",
        );
      }

      if (payload.success === false) {
        throw new Error(
          getReplyErrorMessage(payload),
        );
      }

      const createdMessage = payload.message;

      setBody("");
      setAttachments([]);

      onMessageSent?.(createdMessage);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The reply could not be sent.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <label
        htmlFor="support-reply"
        className="text-sm font-bold text-slate-900"
      >
        Reply to this request
      </label>

      <textarea
        id="support-reply"
        value={body}
        rows={5}
        maxLength={5_000}
        disabled={disabled || submitting}
        onChange={(event) =>
          setBody(event.target.value)
        }
        placeholder="Type your reply..."
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? "support-reply-error" : undefined
        }
        className="mt-3 w-full resize-y rounded-2xl border border-slate-200 px-4 py-3 text-sm leading-6 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-50"
      />

      <div className="mt-4">
        <SupportAttachmentField
          value={attachments}
          disabled={disabled || submitting}
          onChange={setAttachments}
        />
      </div>

      {error ? (
        <div
          id="support-reply-error"
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={
          disabled ||
          submitting ||
          body.trim().length === 0
        }
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-bold text-white transition hover:from-violet-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? (
          <>
            <LoaderCircle
              className="size-4 animate-spin"
              aria-hidden="true"
            />
            Sending reply...
          </>
        ) : (
          <>
            <Send
              className="size-4"
              aria-hidden="true"
            />
            Send reply
          </>
        )}
      </button>
    </form>
  );
}