"use client";

import {
  FileCheck2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  useRef,
  useState,
} from "react";

type DepositMethod =
  | "BANK_TRANSFER"
  | "CRYPTO_USDT_TRC20";

type PaymentProofUploadProps = Readonly<{
  method: DepositMethod;

  disabled?: boolean;

  onFileSelected: (
    file: File | null,
  ) => void;
}>;

const MAX_SIZE_BYTES =
  5 * 1024 * 1024;

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

const ACCEPTED_FILE_TYPES =
  ".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf";

function getUploadContent(
  method: DepositMethod,
): {
  title: string;
  description: string;
  emptyLabel: string;
  selectedLabel: string;
} {
  if (
    method ===
    "CRYPTO_USDT_TRC20"
  ) {
    return {
      title:
        "Upload Transaction Proof",

      description:
        "After sending the USDT, upload a clear transaction confirmation. The proof should show the transferred amount, destination wallet address and transaction hash whenever available.",

      emptyLabel:
        "Upload USDT transaction proof",

      selectedLabel:
        "Transaction proof selected",
    };
  }

  return {
    title:
      "Upload Payment Proof",

    description:
      "After completing the bank transfer, upload a clear payment confirmation. The document should show the transferred amount, transaction date and bank confirmation details.",

    emptyLabel:
      "Upload bank transfer proof",

    selectedLabel:
      "Payment proof selected",
  };
}

function formatFileSize(
  sizeInBytes: number,
): string {
  if (
    sizeInBytes <
    1024
  ) {
    return `${sizeInBytes} B`;
  }

  if (
    sizeInBytes <
    1024 * 1024
  ) {
    return `${(
      sizeInBytes / 1024
    ).toFixed(1)} KB`;
  }

  return `${(
    sizeInBytes /
    1024 /
    1024
  ).toFixed(2)} MB`;
}

export default function PaymentProofUpload({
  method,
  disabled = false,
  onFileSelected,
}: PaymentProofUploadProps) {
  const inputRef =
    useRef<HTMLInputElement>(
      null,
    );

  const [
    selectedFile,
    setSelectedFile,
  ] =
    useState<File | null>(
      null,
    );

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null,
    );

  const content =
    getUploadContent(
      method,
    );

  function resetInput(): void {
    if (inputRef.current) {
      inputRef.current.value =
        "";
    }
  }

  function clearSelectedFile(): void {
    setSelectedFile(null);
    setError(null);
    resetInput();
    onFileSelected(null);
  }

  function selectFile(
    file: File | null,
  ): void {
    if (!file) {
      return;
    }

    if (
      !ALLOWED_MIME_TYPES.includes(
        file.type as
          (typeof ALLOWED_MIME_TYPES)[number],
      )
    ) {
      setSelectedFile(null);
      setError(
        "Only JPG, PNG and PDF files are supported.",
      );
      resetInput();
      onFileSelected(null);
      return;
    }

    if (
      file.size <= 0
    ) {
      setSelectedFile(null);
      setError(
        "The selected file is empty or invalid.",
      );
      resetInput();
      onFileSelected(null);
      return;
    }

    if (
      file.size >
      MAX_SIZE_BYTES
    ) {
      setSelectedFile(null);
      setError(
        "The payment proof must not exceed 5 MB.",
      );
      resetInput();
      onFileSelected(null);
      return;
    }

    setError(null);
    setSelectedFile(file);
    onFileSelected(file);
  }

  return (
    <section
      aria-labelledby="payment-proof-title"
      className="space-y-3"
    >
      <div>
        <h2
          id="payment-proof-title"
          className="text-sm font-black text-slate-950"
        >
          {content.title}
        </h2>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {
            content.description
          }
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={
          ACCEPTED_FILE_TYPES
        }
        disabled={disabled}
        onChange={(
          event,
        ) => {
          selectFile(
            event.target
              .files?.[0] ??
              null,
          );
        }}
        className="sr-only"
      />

      <div className="rounded-[22px] border border-dashed border-slate-300 bg-white p-4">
        <button
          type="button"
          disabled={
            disabled
          }
          onClick={() =>
            inputRef.current?.click()
          }
          className="flex min-h-28 w-full flex-col items-center justify-center rounded-2xl px-4 py-5 text-center transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {selectedFile ? (
            <FileCheck2
              className="size-7 text-emerald-600"
              aria-hidden="true"
            />
          ) : (
            <UploadCloud
              className="size-7 text-violet-600"
              aria-hidden="true"
            />
          )}

          <span className="mt-2 break-all text-sm font-black text-slate-950">
            {selectedFile
              ? content.selectedLabel
              : content.emptyLabel}
          </span>

          {selectedFile ? (
            <>
              <span className="mt-1 max-w-full break-all text-xs font-semibold text-slate-700">
                {
                  selectedFile.name
                }
              </span>

              <span className="mt-1 text-xs text-slate-500">
                {formatFileSize(
                  selectedFile.size,
                )}
              </span>
            </>
          ) : (
            <span className="mt-1 text-xs text-slate-500">
              JPG, PNG or PDF —
              Maximum 5 MB
            </span>
          )}
        </button>

        {selectedFile ? (
          <div className="mt-3 border-t border-slate-100 pt-3">
            <button
              type="button"
              disabled={
                disabled
              }
              onClick={
                clearSelectedFile
              }
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-xs font-black text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2
                className="size-4"
                aria-hidden="true"
              />

              Remove selected file
            </button>
          </div>
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
        >
          {error}
        </p>
      ) : null}
    </section>
  );
}