"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  LoaderCircle,
  Send,
  ShieldCheck,
} from "lucide-react";
import {
  useMemo,
  useState,
} from "react";

import SupportAttachmentField from "@/components/support/contact/support-attachment-field";
import SupportCategorySelect from "@/components/support/contact/support-category-select";
import SupportContactSuccess from "@/components/support/contact/support-contact-success";
import type {
  CreateSupportTicketInput,
  SupportCategoryCode,
  SupportTicketDto,
  SupportUploadResult,
} from "@/lib/support/types";
import {
  createSupportTicketSchema,
} from "@/lib/support/validation";

type CreateTicketApiResponse =
  | {
      success: true;
      ticket: SupportTicketDto;
      message?: string;
    }
  | {
      success: false;
      message?: string;
      fieldErrors?: Record<string, string[]>;
    };

type FormErrors = Partial<
  Record<
    "category" | "subject" | "description" | "form",
    string
  >
>;

export default function SupportContactForm() {
  const [category, setCategory] =
    useState<SupportCategoryCode | "">("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [attachments, setAttachments] = useState<
    SupportUploadResult[]
  >([]);

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [createdTicket, setCreatedTicket] =
    useState<SupportTicketDto | null>(null);

  const remainingCharacters = useMemo(
    () => 5_000 - description.length,
    [description.length],
  );

  function resetForm() {
    setCategory("");
    setSubject("");
    setDescription("");
    setAttachments([]);
    setErrors({});
    setCreatedTicket(null);
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setErrors({});

    const candidate: CreateSupportTicketInput = {
      category:
        category === "" ? "OTHER" : category,
      subject,
      description,
      priority: "NORMAL",
    };

    const validation =
      createSupportTicketSchema.safeParse({
        ...candidate,
        category: category || undefined,
      });

    if (!validation.success) {
      const flattened =
        validation.error.flatten().fieldErrors;

      setErrors({
        category: flattened.category?.[0],
        subject: flattened.subject?.[0],
        description: flattened.description?.[0],
      });
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        "/api/support/tickets",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "include",
          cache: "no-store",
          body: JSON.stringify({
            ...validation.data,
            attachmentIds: attachments.map(
              (attachment) => attachment.id,
            ),
          }),
        },
      );

      const payload = (await response
        .json()
        .catch(() => null)) as
        | CreateTicketApiResponse
        | null;

      if (
        !response.ok ||
        !payload ||
        payload.success !== true
      ) {
        if (
          payload &&
          payload.success === false &&
          payload.fieldErrors
        ) {
          setErrors({
            category:
              payload.fieldErrors.category?.[0],
            subject: payload.fieldErrors.subject?.[0],
            description:
              payload.fieldErrors.description?.[0],
            form: payload.message,
          });
          return;
        }

        throw new Error(
          payload &&
            "message" in payload &&
            payload.message
            ? payload.message
            : "The support request could not be submitted.",
        );
      }

      setCreatedTicket(payload.ticket);
    } catch (caughtError) {
      setErrors({
        form:
          caughtError instanceof Error
            ? caughtError.message
            : "The support request could not be submitted.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (createdTicket) {
    return (
      <SupportContactSuccess
        ticketId={createdTicket.id}
        ticketNumber={createdTicket.ticketNumber}
        onCreateAnother={resetForm}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <header className="mb-6 flex items-center gap-3">
        <Link
          href="/support"
          aria-label="Back to Support"
          className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft
            className="size-5"
            aria-hidden="true"
          />
        </Link>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
            Novera Support
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Contact support
          </h1>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Send a support request
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Describe the issue clearly and our support team
            will reply as soon as possible.
          </p>
        </div>

        <div className="mt-6 space-y-5">
          <SupportCategorySelect
            value={category}
            disabled={submitting}
            error={errors.category}
            onChange={setCategory}
          />

          <div>
            <label
              htmlFor="support-subject"
              className="text-sm font-semibold text-slate-800"
            >
              Subject
            </label>

            <input
              id="support-subject"
              type="text"
              value={subject}
              disabled={submitting}
              maxLength={160}
              autoComplete="off"
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={
                errors.subject
                  ? "support-subject-error"
                  : undefined
              }
              onChange={(event) =>
                setSubject(event.target.value)
              }
              placeholder="Briefly describe your request"
              className={[
                "mt-2 min-h-12 w-full rounded-2xl border bg-white px-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:ring-4",
                errors.subject
                  ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
                  : "border-slate-200 focus:border-violet-500 focus:ring-violet-100",
              ].join(" ")}
            />

            {errors.subject ? (
              <p
                id="support-subject-error"
                role="alert"
                className="mt-2 text-xs font-medium text-rose-600"
              >
                {errors.subject}
              </p>
            ) : null}
          </div>

          <div>
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="support-description"
                className="text-sm font-semibold text-slate-800"
              >
                Description
              </label>

              <span
                className={[
                  "text-xs",
                  remainingCharacters < 0
                    ? "text-rose-600"
                    : "text-slate-400",
                ].join(" ")}
              >
                {remainingCharacters} characters remaining
              </span>
            </div>

            <textarea
              id="support-description"
              value={description}
              disabled={submitting}
              rows={7}
              maxLength={5_000}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description
                  ? "support-description-error"
                  : undefined
              }
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Explain what happened, when it happened and what you expected."
              className={[
                "mt-2 w-full resize-y rounded-2xl border bg-white px-4 py-3 text-sm leading-6 text-slate-950 outline-none transition placeholder:text-slate-400 focus:ring-4",
                errors.description
                  ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
                  : "border-slate-200 focus:border-violet-500 focus:ring-violet-100",
              ].join(" ")}
            />

            {errors.description ? (
              <p
                id="support-description-error"
                role="alert"
                className="mt-2 text-xs font-medium text-rose-600"
              >
                {errors.description}
              </p>
            ) : null}
          </div>

          <SupportAttachmentField
            value={attachments}
            disabled={submitting}
            onChange={setAttachments}
          />

          <div className="flex items-start gap-3 rounded-[20px] border border-violet-100 bg-violet-50 p-4">
            <ShieldCheck
              className="mt-0.5 size-5 shrink-0 text-violet-700"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold text-violet-950">
                Your security is our priority
              </p>
              <p className="mt-1 text-xs leading-5 text-violet-800">
                Novera Support will never ask for your
                password, PIN, verification code or recovery
                phrase.
              </p>
            </div>
          </div>

          {errors.form ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-[20px] border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {errors.form}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              href="/support"
              className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 text-sm font-bold text-white shadow-sm transition hover:from-violet-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                  Sending request...
                </>
              ) : (
                <>
                  <Send
                    className="size-4"
                    aria-hidden="true"
                  />
                  Send request
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
