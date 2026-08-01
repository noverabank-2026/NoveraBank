"use client";

import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  SwitchCamera,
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
} from "react";

import { cn } from "@/lib/utils";

export type UploadedKycSelfie = {
  id?: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url?: string;
  status?: "UPLOADED" | "PENDING" | "REJECTED";
};

export type SelfieUploadProps = {
  initialSelfie?: UploadedKycSelfie | null;
  uploadEndpoint?: string;
  maximumFileSize?: number;
  disabled?: boolean;
  autoUpload?: boolean;
  className?: string;
  onCapture?: (file: File) => void;
  onUploadSuccess?: (selfie: UploadedKycSelfie) => void | Promise<void>;
  onRemove?: (selfie: UploadedKycSelfie | null) => void | Promise<void>;
};

type SelfieStatus =
  | "idle"
  | "camera"
  | "selected"
  | "uploading"
  | "success"
  | "error";

type FacingMode = "user" | "environment";

type SelfieApiResponse = {
  selfie?: UploadedKycSelfie;
  data?: UploadedKycSelfie | { selfie?: UploadedKycSelfie };
  result?: UploadedKycSelfie | { selfie?: UploadedKycSelfie };
  payload?: UploadedKycSelfie | { selfie?: UploadedKycSelfie };
  id?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  url?: string;
  status?: UploadedKycSelfie["status"];
  message?: string;
  error?: string;
};

const DEFAULT_MAX_FILE_SIZE = 8 * 1024 * 1024;
const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const CAPTURE_SIZE = 720;
const CAPTURE_QUALITY = 0.81;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kilobytes = bytes / 1024;

  if (kilobytes < 1024) {
    return `${kilobytes.toFixed(1)} KB`;
  }

  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

function validateSelfieFile(
  file: File,
  maximumFileSize: number,
): string | null {
  if (!file || file.size <= 0) {
    return "The selected image is empty or invalid.";
  }

  if (file.size > maximumFileSize) {
    return `The image is too large. Maximum allowed size is ${formatFileSize(
      maximumFileSize,
    )}.`;
  }

  if (
    !ACCEPTED_MIME_TYPES.includes(
      file.type as (typeof ACCEPTED_MIME_TYPES)[number],
    )
  ) {
    return "Unsupported image format. Use JPG, PNG or WEBP.";
  }

  return null;
}

function sanitizeFileName(fileName: string): string {
  return (
    fileName
      .normalize("NFKD")
      .replace(/[^\w.\- ]+/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 120) || `kyc-selfie-${Date.now()}.jpg`
  );
}

function isUploadedKycSelfie(value: unknown): value is UploadedKycSelfie {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<UploadedKycSelfie>;

  return (
    typeof candidate.fileName === "string" &&
    typeof candidate.fileSize === "number" &&
    typeof candidate.mimeType === "string"
  );
}

function extractUploadedSelfie(
  data: SelfieApiResponse | null,
): UploadedKycSelfie | null {
  if (!data) {
    return null;
  }

  const nestedData =
    data.data && typeof data.data === "object" && "selfie" in data.data
      ? data.data.selfie
      : null;
  const nestedResult =
    data.result && typeof data.result === "object" && "selfie" in data.result
      ? data.result.selfie
      : null;
  const nestedPayload =
    data.payload && typeof data.payload === "object" && "selfie" in data.payload
      ? data.payload.selfie
      : null;

  const candidates: unknown[] = [
    data.selfie,
    nestedData,
    nestedResult,
    nestedPayload,
    data.data,
    data.result,
    data.payload,
    data,
  ];

  for (const candidate of candidates) {
    if (isUploadedKycSelfie(candidate)) {
      return candidate;
    }
  }

  return null;
}

async function parseResponse(
  response: Response,
): Promise<SelfieApiResponse | null> {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  try {
    return (await response.json()) as SelfieApiResponse;
  } catch {
    return null;
  }
}

function createSelfieFile(blob: Blob): File {
  return new File([blob], `kyc-selfie-${Date.now()}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}

export function SelfieUpload({
  initialSelfie = null,
  uploadEndpoint = "/api/kyc/selfie",
  maximumFileSize = DEFAULT_MAX_FILE_SIZE,
  disabled = false,
  autoUpload = true,
  className,
  onCapture,
  onUploadSuccess,
  onRemove,
}: SelfieUploadProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewBlobUrlRef = useRef<string | null>(null);
  const activeUploadRef = useRef<{
    id: number;
    controller: AbortController;
  } | null>(null);
  const uploadSequenceRef = useRef(0);
  const mountedRef = useRef(true);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedSelfie, setUploadedSelfie] =
    useState<UploadedKycSelfie | null>(initialSelfie);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialSelfie?.url ?? null,
  );
  const [status, setStatus] = useState<SelfieStatus>(
    initialSelfie ? "success" : "idle",
  );
  const [facingMode, setFacingMode] = useState<FacingMode>("user");
  const [progress, setProgress] = useState(initialSelfie ? 100 : 0);
  const [message, setMessage] = useState<string | null>(null);
  const [cameraSupported, setCameraSupported] = useState(true);

  const isBusy = status === "uploading";
  const isBlocked = disabled || isBusy;

  const revokeBlobPreview = useCallback(() => {
    if (previewBlobUrlRef.current) {
      URL.revokeObjectURL(previewBlobUrlRef.current);
      previewBlobUrlRef.current = null;
    }
  }, []);

  const replacePreview = useCallback(
    (nextUrl: string | null, isBlob = false) => {
      revokeBlobPreview();

      if (isBlob && nextUrl) {
        previewBlobUrlRef.current = nextUrl;
      }

      setPreviewUrl(nextUrl);
    },
    [revokeBlobPreview],
  );

  const stopCamera = useCallback(() => {
    const stream = streamRef.current;

    if (stream) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
    }

    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    setCameraSupported(
      typeof navigator !== "undefined" &&
        Boolean(navigator.mediaDevices?.getUserMedia),
    );
  }, []);

  useEffect(() => {
    setUploadedSelfie(initialSelfie);
    setSelectedFile(null);

    if (initialSelfie?.url) {
      replacePreview(initialSelfie.url);
    } else if (!initialSelfie) {
      replacePreview(null);
    }

    setStatus(initialSelfie ? "success" : "idle");
    setProgress(initialSelfie ? 100 : 0);
    setMessage(null);
  }, [
    initialSelfie?.id,
    initialSelfie?.fileName,
    initialSelfie?.fileSize,
    initialSelfie?.mimeType,
    initialSelfie?.status,
    initialSelfie?.url,
    replacePreview,
  ]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      stopCamera();
      revokeBlobPreview();

      const activeUpload = activeUploadRef.current;
      activeUploadRef.current = null;
      activeUpload?.controller.abort();
    };
  }, [revokeBlobPreview, stopCamera]);

  const startCamera = useCallback(
    async (mode: FacingMode = facingMode) => {
      if (disabled || activeUploadRef.current) {
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraSupported(false);
        setStatus("error");
        setMessage(
          "Camera access is not supported by this browser. Upload a selfie instead.",
        );
        return;
      }

      stopCamera();
      replacePreview(null);
      setSelectedFile(null);
      setUploadedSelfie(null);
      setMessage(null);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: mode },
            width: { ideal: CAPTURE_SIZE },
            height: { ideal: CAPTURE_SIZE },
            aspectRatio: { ideal: 1 },
          },
        });

        if (!mountedRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        const video = videoRef.current;

        if (video) {
          video.srcObject = stream;
          await video.play();
        }

        setFacingMode(mode);
        setStatus("camera");
      } catch (error) {
        stopCamera();
        setStatus("error");

        if (
          error instanceof DOMException &&
          (error.name === "NotAllowedError" ||
            error.name === "PermissionDeniedError")
        ) {
          setMessage(
            "Camera permission was denied. Allow camera access or upload a selfie from your device.",
          );
          return;
        }

        setMessage(
          "Unable to start the camera. Upload a selfie from your device instead.",
        );
      }
    },
    [disabled, facingMode, replacePreview, stopCamera],
  );

  const uploadSelfie = useCallback(
    async (file: File) => {
      const previousUpload = activeUploadRef.current;

      if (previousUpload) {
        previousUpload.controller.abort();
      }

      const uploadId = ++uploadSequenceRef.current;
      const controller = new AbortController();
      activeUploadRef.current = { id: uploadId, controller };

      const isCurrentUpload = () =>
        mountedRef.current &&
        activeUploadRef.current?.id === uploadId &&
        !controller.signal.aborted;

      setStatus("uploading");
      setProgress(20);
      setMessage(null);

      const formData = new FormData();
      formData.append("file", file, sanitizeFileName(file.name));

      try {
        await Promise.resolve();

        if (!isCurrentUpload()) {
          return;
        }

        setProgress(60);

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

        if (!isCurrentUpload()) {
          return;
        }

        setProgress(90);
        const data = await parseResponse(response);

        if (!response.ok) {
          throw new Error(
            data?.message ??
              data?.error ??
              "Unable to upload your selfie.",
          );
        }

        const selfie: UploadedKycSelfie =
          extractUploadedSelfie(data) ?? {
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type,
            status: "UPLOADED",
          };

        if (!isCurrentUpload()) {
          return;
        }

        setUploadedSelfie(selfie);
        setProgress(100);
        setStatus("success");
        setMessage("Selfie uploaded successfully.");

        try {
          await onUploadSuccess?.(selfie);
        } catch (callbackError) {
          console.error(
            "The selfie was uploaded, but the parent success callback failed:",
            callbackError,
          );
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof DOMException && error.name === "AbortError")
        ) {
          return;
        }

        if (!isCurrentUpload()) {
          return;
        }

        setStatus("error");
        setProgress(0);
        setMessage(
          error instanceof Error
            ? error.message
            : "Unable to upload your selfie. Please try again.",
        );
      } finally {
        if (activeUploadRef.current?.id === uploadId) {
          activeUploadRef.current = null;
        }
      }
    },
    [onUploadSuccess, uploadEndpoint],
  );

  const handleFile = useCallback(
    async (file: File | null) => {
      if (!file || disabled) {
        return;
      }

      const validationError = validateSelfieFile(file, maximumFileSize);

      if (validationError) {
        setSelectedFile(null);
        setUploadedSelfie(null);
        setStatus("error");
        setProgress(0);
        setMessage(validationError);
        replacePreview(null);
        return;
      }

      stopCamera();

      const nextPreviewUrl = URL.createObjectURL(file);

      replacePreview(nextPreviewUrl, true);
      setSelectedFile(file);
      setUploadedSelfie(null);
      setStatus("selected");
      setProgress(0);
      setMessage(null);

      try {
        onCapture?.(file);
      } catch (captureCallbackError) {
        console.error("The selfie capture callback failed:", captureCallbackError);
      }

      if (autoUpload) {
        await uploadSelfie(file);
      }
    },
    [
      autoUpload,
      disabled,
      maximumFileSize,
      onCapture,
      replacePreview,
      stopCamera,
      uploadSelfie,
    ],
  );

  const capturePhoto = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (
      disabled ||
      activeUploadRef.current ||
      !video ||
      !canvas ||
      video.videoWidth <= 0 ||
      video.videoHeight <= 0
    ) {
      setStatus("error");
      setMessage("The camera is not ready. Please try again.");
      return;
    }

    const sourceSize = Math.min(video.videoWidth, video.videoHeight);
    const sourceX = (video.videoWidth - sourceSize) / 2;
    const sourceY = (video.videoHeight - sourceSize) / 2;

    canvas.width = CAPTURE_SIZE;
    canvas.height = CAPTURE_SIZE;

    const context = canvas.getContext("2d");

    if (!context) {
      setStatus("error");
      setMessage("Unable to capture the selfie. Please try again.");
      return;
    }

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, CAPTURE_SIZE, CAPTURE_SIZE);

    if (facingMode === "user") {
      context.translate(CAPTURE_SIZE, 0);
      context.scale(-1, 1);
    }

    context.drawImage(
      video,
      sourceX,
      sourceY,
      sourceSize,
      sourceSize,
      0,
      0,
      CAPTURE_SIZE,
      CAPTURE_SIZE,
    );

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", CAPTURE_QUALITY);
    });

    if (!blob) {
      setStatus("error");
      setMessage("Unable to create the selfie image. Please try again.");
      return;
    }

    stopCamera();
    await handleFile(createSelfieFile(blob));
  }, [disabled, facingMode, handleFile, stopCamera]);

  const switchCamera = useCallback(async () => {
    const nextMode: FacingMode =
      facingMode === "user" ? "environment" : "user";

    await startCamera(nextMode);
  }, [facingMode, startCamera]);

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0] ?? null;
      event.target.value = "";
      void handleFile(file);
    },
    [handleFile],
  );

  const handleManualUpload = useCallback(async () => {
    if (!selectedFile || disabled || activeUploadRef.current) {
      return;
    }

    await uploadSelfie(selectedFile);
  }, [disabled, selectedFile, uploadSelfie]);

  const handleRemove = useCallback(async () => {
    if (activeUploadRef.current) {
      return;
    }

    stopCamera();
    replacePreview(null);

    const previousSelfie = uploadedSelfie;

    setSelectedFile(null);
    setUploadedSelfie(null);
    setStatus("idle");
    setProgress(0);
    setMessage(null);

    try {
      await onRemove?.(previousSelfie);
    } catch (removeError) {
      console.error("The selfie remove callback failed:", removeError);
    }
  }, [onRemove, replacePreview, stopCamera, uploadedSelfie]);

  const handleRetake = useCallback(() => {
    if (disabled || activeUploadRef.current) {
      return;
    }

    void startCamera("user");
  }, [disabled, startCamera]);

  const currentFileName = useMemo(
    () => uploadedSelfie?.fileName ?? selectedFile?.name ?? null,
    [selectedFile?.name, uploadedSelfie?.fileName],
  );
  const currentFileSize = useMemo(
    () => uploadedSelfie?.fileSize ?? selectedFile?.size ?? null,
    [selectedFile?.size, uploadedSelfie?.fileSize],
  );

  return (
    <section
      aria-labelledby={`${inputId}-title`}
      className={cn(
        [
          "overflow-hidden rounded-[22px]",
          "border border-slate-200 bg-white",
          "shadow-[0_14px_40px_rgba(15,23,42,0.05)]",
        ],
        className,
      )}
    >
      <div className="border-b border-slate-100 px-4 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[15px] bg-violet-50 text-violet-700">
            <Camera aria-hidden="true" className="size-5" />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id={`${inputId}-title`}
                className="text-[15px] font-extrabold tracking-[-0.02em] text-slate-950"
              >
                Take a selfie
              </h2>

              <span className="rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-bold text-red-600">
                Required
              </span>
            </div>

            <p className="mt-1 text-[10px] leading-4 text-slate-500">
              Take a clear photo of your face so we can compare it with your
              identity document.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        {status === "camera" ? (
          <div className="overflow-hidden rounded-[22px] border border-slate-200 bg-slate-950">
            <div className="relative aspect-square w-full overflow-hidden">
              <video
                ref={videoRef}
                muted
                playsInline
                autoPlay
                aria-label="Live camera preview"
                className={cn(
                  "size-full object-cover",
                  facingMode === "user" && "-scale-x-100",
                )}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div className="h-[72%] w-[58%] rounded-[48%] border-2 border-white/90 shadow-[0_0_0_999px_rgba(15,23,42,0.35)]" />
              </div>

              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
                <span className="rounded-full bg-slate-950/65 px-3 py-1.5 text-[9px] font-bold text-white backdrop-blur">
                  Center your face
                </span>

                <button
                  type="button"
                  onClick={() => {
                    void switchCamera();
                  }}
                  className="inline-flex size-10 items-center justify-center rounded-full bg-slate-950/65 text-white backdrop-blur transition hover:bg-slate-950/80"
                  aria-label="Switch camera"
                >
                  <SwitchCamera aria-hidden="true" className="size-4.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-white/10 bg-slate-950 px-4 py-4">
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setStatus("idle");
                }}
                className="justify-self-start text-[10px] font-bold text-white/70 transition hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isBlocked}
                onClick={() => {
                  void capturePhoto();
                }}
                aria-label="Capture selfie"
                className="inline-flex size-16 items-center justify-center rounded-full border-4 border-white bg-white/25 shadow-lg transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="size-11 rounded-full bg-white" />
              </button>

              <span />
            </div>
          </div>
        ) : previewUrl ? (
          <div className="overflow-hidden rounded-[22px] border border-slate-200 bg-slate-50">
            <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Selfie preview"
                className="size-full object-cover"
              />

              {status === "success" ? (
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[9px] font-bold text-white shadow-sm">
                  <CheckCircle2 aria-hidden="true" className="size-3" />
                  Uploaded
                </span>
              ) : null}
            </div>

            <div className="border-t border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-white text-violet-700 ring-1 ring-slate-200">
                  <ImagePlus aria-hidden="true" className="size-4.5" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold text-slate-900">
                    {currentFileName ?? "KYC selfie"}
                  </p>

                  <p className="mt-0.5 text-[9px] text-slate-500">
                    {currentFileSize !== null
                      ? formatFileSize(currentFileSize)
                      : "Image selected"}
                  </p>
                </div>
              </div>

              {status === "uploading" ? (
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[9px] font-semibold text-slate-600">
                      Uploading securely…
                    </span>

                    <span className="text-[9px] font-bold text-violet-700">
                      {progress}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-700 via-indigo-600 to-blue-600 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : null}

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isBlocked}
                  onClick={handleRetake}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[14px] border border-slate-200 bg-white px-3 text-[10px] font-bold text-slate-800 transition hover:border-violet-200 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  Retake
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    void handleRemove();
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[14px] border border-red-200 bg-red-50 px-3 text-[10px] font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 aria-hidden="true" className="size-3.5" />
                  Remove
                </button>
              </div>

              {!autoUpload &&
              selectedFile &&
              status !== "success" &&
              status !== "uploading" ? (
                <button
                  type="button"
                  onClick={() => {
                    void handleManualUpload();
                  }}
                  className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-violet-700 via-indigo-600 to-blue-600 px-4 text-[11px] font-bold text-white shadow-[0_10px_24px_rgba(79,70,229,0.22)]"
                >
                  <UploadCloud aria-hidden="true" className="size-4" />
                  Upload selfie
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="rounded-[22px] border-2 border-dashed border-slate-300 bg-slate-50/70 px-5 py-8 text-center">
            <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-white text-violet-700 shadow-sm ring-1 ring-slate-200">
              {cameraSupported ? (
                <Camera aria-hidden="true" className="size-7" />
              ) : (
                <CameraOff aria-hidden="true" className="size-7" />
              )}
            </span>

            <h3 className="mt-4 text-[14px] font-extrabold text-slate-950">
              Verify your face
            </h3>

            <p className="mx-auto mt-1 max-w-sm text-[10px] leading-4 text-slate-500">
              Use your camera for the best result, or upload a recent selfie
              taken in good lighting.
            </p>

            <div className="mx-auto mt-5 grid max-w-sm gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={isBlocked || !cameraSupported}
                onClick={() => {
                  void startCamera("user");
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] bg-gradient-to-r from-violet-700 via-indigo-600 to-blue-600 px-4 text-[11px] font-bold text-white shadow-[0_10px_24px_rgba(79,70,229,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              >
                <Camera aria-hidden="true" className="size-4" />
                Open camera
              </button>

              <button
                type="button"
                disabled={isBlocked}
                onClick={() => {
                  fileInputRef.current?.click();
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] border border-slate-200 bg-white px-4 text-[11px] font-bold text-slate-800 transition hover:border-violet-200 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ImagePlus aria-hidden="true" className="size-4" />
                Upload photo
              </button>
            </div>

            <p className="mt-4 text-[9px] leading-4 text-slate-400">
              JPG, PNG or WEBP · Maximum {formatFileSize(maximumFileSize)}
            </p>
          </div>
        )}

        {status === "uploading" ? (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-[16px] border border-violet-100 bg-violet-50 p-3.5"
          >
            <LoaderCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 animate-spin text-violet-700"
            />

            <p className="text-[10px] font-medium leading-4 text-violet-900">
              Your selfie is being encrypted and uploaded securely.
            </p>
          </div>
        ) : null}

        {message ? (
          <div
            role={status === "error" ? "alert" : "status"}
            aria-live="polite"
            className={cn(
              "flex items-start gap-2.5 rounded-[16px] border p-3.5",
              status === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700",
            )}
          >
            {status === "error" ? (
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
            ) : (
              <CheckCircle2
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
            )}

            <p className="text-[10px] font-medium leading-4">{message}</p>
          </div>
        ) : null}

        <div className="rounded-[18px] border border-emerald-100 bg-emerald-50/70 p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <ShieldCheck aria-hidden="true" className="size-4" />
            </span>

            <div>
              <p className="text-[10px] font-bold text-emerald-950">
                Selfie requirements
              </p>

              <ul className="mt-2 space-y-1 text-[9px] leading-4 text-emerald-900/75">
                <li>• Look directly at the camera with a neutral expression.</li>
                <li>• Keep your full face visible and centered.</li>
                <li>• Remove sunglasses, hats and face coverings.</li>
                <li>• Use good lighting and avoid blur or strong shadows.</li>
                <li>• Do not upload a photo of another photo or screen.</li>
              </ul>
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_MIME_TYPES.join(",")}
          capture="user"
          disabled={isBlocked}
          onChange={handleInputChange}
          className="sr-only"
        />

        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      </div>
    </section>
  );
}

export default SelfieUpload;