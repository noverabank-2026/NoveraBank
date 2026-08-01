"use client";

import {
  AlertCircle,
  CheckCircle2,
  FileImage,
  FileText,
  IdCard,
  LoaderCircle,
  BookOpen,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import { cn } from "@/lib/utils";

export type KycDocumentType =
  | "PASSPORT"
  | "NATIONAL_ID"
  | "RESIDENCE_PERMIT"
  | "DRIVER_LICENSE";

export type UploadedKycDocument = {
  id?: string;
  type: KycDocumentType;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url?: string;
  status?: "UPLOADED" | "PENDING" | "REJECTED";
};

export type DocumentUploadCardProps = {
  documentType?: KycDocumentType;
  initialDocument?: UploadedKycDocument | null;
  uploadEndpoint?: string;
  acceptedMimeTypes?: readonly string[];
  maximumFileSize?: number;
  disabled?: boolean;
  autoUpload?: boolean;
  required?: boolean;
  className?: string;
  onUploadSuccess?: (document: UploadedKycDocument) => void | Promise<void>;
  onRemove?: (document: UploadedKycDocument | null) => void | Promise<void>;
  onFileSelected?: (file: File, documentType: KycDocumentType) => void;
};

type UploadStatus = "idle" | "selected" | "uploading" | "success" | "error";

type ApiResponse = {
  success?: boolean;
  document?: UploadedKycDocument;
  data?: {
    document?: UploadedKycDocument;
  };
  result?: {
    document?: UploadedKycDocument;
  };
  message?: string;
  error?: string | {
    message?: string;
  };
};

const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024;

const DEFAULT_ACCEPTED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

const DOCUMENT_OPTIONS: readonly {
  value: KycDocumentType;
  label: string;
  description: string;
}[] = [
  {
    value: "PASSPORT",
    label: "Passport",
    description: "Upload the photo page of your valid passport.",
  },
  {
    value: "NATIONAL_ID",
    label: "National ID Card",
    description: "Upload a clear image of your valid national identity card.",
  },
  {
    value: "RESIDENCE_PERMIT",
    label: "Residence Permit",
    description: "Upload your valid residence permit.",
  },
  {
    value: "DRIVER_LICENSE",
    label: "Driver License",
    description: "Upload your valid driver license.",
  },
];

function getDocumentLabel(type: KycDocumentType): string {
  return DOCUMENT_OPTIONS.find((option) => option.value === type)?.label ?? "Identity Document";
}

function getDocumentDescription(type: KycDocumentType): string {
  return DOCUMENT_OPTIONS.find((option) => option.value === type)?.description ?? "Upload a clear and valid identity document.";
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) return `${kilobytes.toFixed(1)} KB`;
  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

function getExtension(fileName: string): string {
  const parts = fileName.split(".");
  return parts.length > 1 ? parts.at(-1)?.toLowerCase() ?? "" : "";
}

function isAllowedExtension(fileName: string): boolean {
  return ["jpg", "jpeg", "png", "webp", "pdf"].includes(getExtension(fileName));
}

function sanitizeFileName(fileName: string): string {
  return fileName.normalize("NFKD").replace(/[^\w.\- ]+/g, "").replace(/\s+/g, "-").slice(0, 120);
}

function validateFile(
  file: File,
  acceptedMimeTypes: readonly string[],
  maximumFileSize: number,
): string | null {
  if (!file || file.size <= 0) return "The selected file is empty or invalid.";
  if (file.size > maximumFileSize) {
    return `The file is too large. Maximum allowed size is ${formatFileSize(maximumFileSize)}.`;
  }
  if (!acceptedMimeTypes.includes(file.type)) {
    return "Unsupported file format. Use JPG, PNG, WEBP or PDF.";
  }
  if (!isAllowedExtension(file.name)) {
    return "Unsupported file extension. Use JPG, JPEG, PNG, WEBP or PDF.";
  }
  return null;
}

async function parseResponse(response: Response): Promise<ApiResponse | null> {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.toLowerCase().includes("application/json")) {
    return null;
  }

  try {
    return (await response.json()) as ApiResponse;
  } catch {
    return null;
  }
}

function getApiErrorMessage(data: ApiResponse | null): string | null {
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }

  if (typeof data?.error === "string" && data.error.trim()) {
    return data.error;
  }

  if (
    data?.error &&
    typeof data.error === "object" &&
    typeof data.error.message === "string"
  ) {
    return data.error.message;
  }

  return null;
}

function getUploadedDocumentFromResponse({
  data,
  file,
  type,
}: {
  data: ApiResponse | null;
  file: File;
  type: KycDocumentType;
}): UploadedKycDocument {
  return (
    data?.document ??
    data?.data?.document ??
    data?.result?.document ?? {
      type,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      status: "UPLOADED",
    }
  );
}

function DocumentTypeIcon({ type, className }: { type: KycDocumentType; className?: string }) {
  if (type === "PASSPORT") return <BookOpen aria-hidden="true" className={className} />;
  if (type === "NATIONAL_ID") return <IdCard aria-hidden="true" className={className} />;
  if (type === "RESIDENCE_PERMIT") return <FileText aria-hidden="true" className={className} />;
  return <IdCard aria-hidden="true" className={className} />;
}

export function DocumentUploadCard({
  documentType = "PASSPORT",
  initialDocument = null,
  uploadEndpoint = "/api/kyc/documents",
  acceptedMimeTypes = DEFAULT_ACCEPTED_MIME_TYPES,
  maximumFileSize = DEFAULT_MAX_FILE_SIZE,
  disabled = false,
  autoUpload = true,
  required = true,
  className,
  onUploadSuccess,
  onRemove,
  onFileSelected,
}: DocumentUploadCardProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const previewUrlRef = useRef<string | null>(initialDocument?.url ?? null);

  const [selectedType, setSelectedType] = useState<KycDocumentType>(documentType);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedDocument, setUploadedDocument] = useState<UploadedKycDocument | null>(initialDocument);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialDocument?.url ?? null);
  const [status, setStatus] = useState<UploadStatus>(initialDocument ? "success" : "idle");
  const [progress, setProgress] = useState(initialDocument ? 100 : 0);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const accepts = useMemo(() => acceptedMimeTypes.join(","), [acceptedMimeTypes]);
  const isBusy = status === "uploading";
  const isBlocked = disabled || isBusy;

  useEffect(() => setSelectedType(documentType), [documentType]);

  const replacePreview = useCallback((nextUrl: string | null) => {
    const previousUrl = previewUrlRef.current;

    if (
      previousUrl?.startsWith("blob:") &&
      previousUrl !== nextUrl
    ) {
      URL.revokeObjectURL(previousUrl);
    }

    previewUrlRef.current = nextUrl;
    setPreviewUrl(nextUrl);
  }, []);

  useEffect(() => {
    setUploadedDocument(initialDocument);
    setSelectedFile(null);
    setStatus(initialDocument ? "success" : "idle");
    setProgress(initialDocument ? 100 : 0);
    setMessage(null);
    replacePreview(initialDocument?.url ?? null);
  }, [initialDocument, replacePreview]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();

      const currentPreviewUrl = previewUrlRef.current;

      if (currentPreviewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(currentPreviewUrl);
      }
    };
  }, []);

  const clearPreview = useCallback(() => {
    replacePreview(null);
  }, [replacePreview]);

  const uploadFile = useCallback(async (file: File, type: KycDocumentType) => {
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus("uploading");
    setProgress(10);
    setMessage(null);

    const formData = new FormData();
    formData.append("documentType", type);
    formData.append("file", file, sanitizeFileName(file.name));

    const progressTimer = window.setInterval(() => {
      setProgress((current) => {
        if (current >= 92) {
          return current;
        }

        return Math.min(
          current + Math.max(1, Math.ceil(Math.random() * 7)),
          92,
        );
      });
    }, 250);

    try {
      const response = await fetch(uploadEndpoint, {
        method: "POST",
        body: formData,
        credentials: "same-origin",
        cache: "no-store",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      });

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          getApiErrorMessage(data) ??
            "Unable to upload this document.",
        );
      }

      const document = getUploadedDocumentFromResponse({
        data,
        file,
        type,
      });

      window.clearInterval(progressTimer);

      setUploadedDocument(document);
      setSelectedFile(file);
      setProgress(100);
      setStatus("success");
      setMessage(
        data?.message?.trim() ||
          "Document uploaded successfully.",
      );

      try {
        await Promise.resolve(onUploadSuccess?.(document));
      } catch (callbackError) {
        console.error(
          "[KYC_DOCUMENT_UPLOAD_SUCCESS_CALLBACK_ERROR]",
          callbackError,
        );
      }
    } catch (error: unknown) {
      window.clearInterval(progressTimer);

      if (
        error instanceof DOMException &&
        error.name === "AbortError"
      ) {
        return;
      }

      setStatus("error");
      setProgress(0);
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to upload this document. Please try again.",
      );
    } finally {
      window.clearInterval(progressTimer);

      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }, [onUploadSuccess, uploadEndpoint]);

  const handleFile = useCallback(async (file: File | null) => {
    if (!file || isBlocked) return;

    const validationError = validateFile(file, acceptedMimeTypes, maximumFileSize);
    if (validationError) {
      setSelectedFile(null);
      setUploadedDocument(null);
      setStatus("error");
      setProgress(0);
      setMessage(validationError);
      clearPreview();
      return;
    }

    const nextPreviewUrl =
      file.type === "application/pdf"
        ? null
        : URL.createObjectURL(file);

    replacePreview(nextPreviewUrl);
    setSelectedFile(file);
    setUploadedDocument(null);
    setStatus("selected");
    setProgress(0);
    setMessage(null);
    onFileSelected?.(file, selectedType);

    if (autoUpload) await uploadFile(file, selectedType);
  }, [
    acceptedMimeTypes,
    autoUpload,
    clearPreview,
    isBlocked,
    maximumFileSize,
    onFileSelected,
    replacePreview,
    selectedType,
    uploadFile,
  ]);

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    void handleFile(file);
    event.target.value = "";
  }

  function handleDragEnter(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!isBlocked) setIsDragging(true);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!isBlocked) event.dataTransfer.dropEffect = "copy";
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (isBlocked) return;
    void handleFile(event.dataTransfer.files?.[0] ?? null);
  }

  async function handleManualUpload() {
    if (!selectedFile || isBlocked) return;
    await uploadFile(selectedFile, selectedType);
  }

  async function handleRemove() {
    if (isBusy) return;
    abortControllerRef.current?.abort();
    clearPreview();
    const previousDocument = uploadedDocument;
    setSelectedFile(null);
    setUploadedDocument(null);
    setStatus("idle");
    setProgress(0);
    setMessage(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    try {
      await Promise.resolve(onRemove?.(previousDocument));
    } catch (removeError) {
      console.error(
        "[KYC_DOCUMENT_REMOVE_CALLBACK_ERROR]",
        removeError,
      );
    }
  }

  const currentFileName = uploadedDocument?.fileName ?? selectedFile?.name ?? null;
  const currentFileSize = uploadedDocument?.fileSize ?? selectedFile?.size ?? null;
  const currentMimeType = uploadedDocument?.mimeType ?? selectedFile?.type ?? null;

  return (
    <section
      aria-labelledby={`${inputId}-title`}
      className={cn("overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.05)]", className)}
    >
      <div className="border-b border-slate-100 px-4 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[15px] bg-violet-50 text-violet-700">
            <DocumentTypeIcon type={selectedType} className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id={`${inputId}-title`} className="text-[15px] font-extrabold tracking-[-0.02em] text-slate-950">Identity document</h2>
              {required ? <span className="rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-bold text-red-600">Required</span> : null}
            </div>
            <p className="mt-1 text-[10px] leading-4 text-slate-500">Choose one valid document and upload a clear, readable copy.</p>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        <div>
          <label htmlFor={`${inputId}-type`} className="mb-2 block text-[11px] font-bold text-slate-800">Document type</label>
          <select
            id={`${inputId}-type`}
            value={selectedType}
            disabled={isBlocked || Boolean(uploadedDocument)}
            onChange={(event) => {
              setSelectedType(event.target.value as KycDocumentType);
              setMessage(null);
            }}
            className="min-h-12 w-full rounded-[14px] border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-950 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          >
            {DOCUMENT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <p className="mt-1.5 text-[9px] leading-4 text-slate-500">{getDocumentDescription(selectedType)}</p>
        </div>

        {!currentFileName ? (
          <div
            role="button"
            tabIndex={isBlocked ? -1 : 0}
            aria-disabled={isBlocked}
            onClick={() => !isBlocked && fileInputRef.current?.click()}
            onKeyDown={(event) => {
              if (!isBlocked && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "relative flex min-h-56 flex-col items-center justify-center rounded-[20px] border-2 border-dashed px-5 py-8 text-center outline-none transition duration-200 focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2",
              isBlocked
                ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-70"
                : isDragging
                  ? "cursor-copy border-violet-500 bg-violet-50"
                  : "cursor-pointer border-slate-300 bg-slate-50/70 hover:border-violet-400 hover:bg-violet-50/60",
            )}
          >
            <span className="flex size-14 items-center justify-center rounded-full bg-white text-violet-700 shadow-sm ring-1 ring-slate-200">
              <UploadCloud aria-hidden="true" className="size-6" />
            </span>
            <p className="mt-4 text-[13px] font-extrabold text-slate-950">Drop your document here</p>
            <p className="mt-1 max-w-xs text-[10px] leading-4 text-slate-500">or select a file from your device</p>
            <span className="mt-4 inline-flex min-h-10 items-center justify-center rounded-[13px] bg-violet-700 px-4 text-[11px] font-bold text-white shadow-sm">Browse files</span>
            <p className="mt-4 text-[9px] leading-4 text-slate-400">JPG, JPEG, PNG, WEBP or PDF · Maximum {formatFileSize(maximumFileSize)}</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-[20px] border border-slate-200 bg-slate-50">
            <div className="relative flex min-h-48 items-center justify-center bg-white">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt={`Preview of ${getDocumentLabel(selectedType)}`} className="max-h-72 w-full object-contain p-4" />
              ) : (
                <div className="flex flex-col items-center px-6 py-10 text-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                    {currentMimeType === "application/pdf" ? <FileText aria-hidden="true" className="size-6" /> : <FileImage aria-hidden="true" className="size-6" />}
                  </span>
                  <p className="mt-3 text-[12px] font-bold text-slate-900">Document ready</p>
                  <p className="mt-1 text-[9px] text-slate-500">A visual preview is not available for this file format.</p>
                </div>
              )}
              {status === "success" ? (
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[9px] font-bold text-white shadow-sm">
                  <CheckCircle2 aria-hidden="true" className="size-3" />Uploaded
                </span>
              ) : null}
            </div>

            <div className="border-t border-slate-200 p-4">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-white text-violet-700 ring-1 ring-slate-200">
                  {currentMimeType === "application/pdf" ? <FileText aria-hidden="true" className="size-[18px]" /> : <FileImage aria-hidden="true" className="size-[18px]" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold text-slate-900">{currentFileName}</p>
                  <p className="mt-0.5 text-[9px] text-slate-500">{currentFileSize !== null ? formatFileSize(currentFileSize) : "Unknown size"} · {getExtension(currentFileName).toUpperCase() || "FILE"}</p>
                </div>
              </div>

              {status === "uploading" ? (
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[9px] font-semibold text-slate-600">Uploading securely…</span>
                    <span className="text-[9px] font-bold text-violet-700">{progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-gradient-to-r from-violet-700 via-indigo-600 to-blue-600 transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              ) : null}

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button type="button" disabled={isBlocked} onClick={() => fileInputRef.current?.click()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[14px] border border-slate-200 bg-white px-3 text-[10px] font-bold text-slate-800 transition hover:border-violet-200 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50">
                  <RefreshCw aria-hidden="true" className="size-3.5" />Replace
                </button>
                <button type="button" disabled={isBusy} onClick={() => void handleRemove()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[14px] border border-red-200 bg-red-50 px-3 text-[10px] font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50">
                  <Trash2 aria-hidden="true" className="size-3.5" />Remove
                </button>
              </div>

              {!autoUpload && selectedFile && status !== "success" && status !== "uploading" ? (
                <button type="button" onClick={() => void handleManualUpload()} className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-violet-700 via-indigo-600 to-blue-600 px-4 text-[11px] font-bold text-white shadow-[0_10px_24px_rgba(79,70,229,0.22)]">
                  <UploadCloud aria-hidden="true" className="size-4" />Upload document
                </button>
              ) : null}
            </div>
          </div>
        )}

        {status === "uploading" ? (
          <div role="status" aria-live="polite" className="flex items-start gap-2.5 rounded-[16px] border border-violet-100 bg-violet-50 p-3.5">
            <LoaderCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 animate-spin text-violet-700" />
            <p className="text-[10px] font-medium leading-4 text-violet-900">Your document is being encrypted and uploaded securely.</p>
          </div>
        ) : null}

        {message ? (
          <div role={status === "error" ? "alert" : "status"} aria-live="polite" className={cn("flex items-start gap-2.5 rounded-[16px] border p-3.5", status === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700")}>
            {status === "error" ? <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> : <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
            <p className="text-[10px] font-medium leading-4">{message}</p>
          </div>
        ) : null}

        <div className="rounded-[16px] border border-amber-100 bg-amber-50 p-4">
          <p className="text-[10px] font-bold text-amber-950">Document quality requirements</p>
          <ul className="mt-2 space-y-1 text-[9px] leading-4 text-amber-900/75">
            <li>• The entire document must be visible.</li>
            <li>• All text and the photograph must be clear and readable.</li>
            <li>• Do not upload screenshots, edited images or expired documents.</li>
            <li>• Avoid glare, blur, shadows and cropped edges.</li>
          </ul>
        </div>

        <input ref={fileInputRef} id={inputId} type="file" accept={accepts} disabled={isBlocked} onChange={handleInputChange} className="sr-only" />
      </div>
    </section>
  );
}

export default DocumentUploadCard;