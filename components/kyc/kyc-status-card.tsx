"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileSearch,
  HelpCircle,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { cn } from "@/lib/utils";

export type KycStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "MORE_INFORMATION_REQUIRED";

export type KycStatusResponse = {
  status: KycStatus;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  approvedAt?: string | null;
  rejectedAt?: string | null;
  rejectionReason?: string | null;
  additionalInformationMessage?: string | null;
  reference?: string | null;
};

export type KycStatusCardProps = {
  status?: KycStatus;
  initialData?: KycStatusResponse | null;
  statusEndpoint?: string;
  pollInterval?: number;
  enablePolling?: boolean;
  autoRedirectOnApproved?: boolean;
  approvedRedirectHref?: string;
  dashboardHref?: string;
  startKycHref?: string;
  continueKycHref?: string;
  helpHref?: string;
  className?: string;
  compact?: boolean;
  onStatusChange?: (
    data: KycStatusResponse,
  ) => void | Promise<void>;
  onApproved?: (
    data: KycStatusResponse,
  ) => void | Promise<void>;
};

type StatusConfig = {
  title: string;
  description: string;
  badgeLabel: string;
  icon: typeof Clock3;
  tone: "slate" | "violet" | "amber" | "emerald" | "red";
  actionLabel?: string;
  actionHref?: string;
};

type StatusApiPayload = {
  status?: KycStatus;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  approvedAt?: string | null;
  rejectedAt?: string | null;
  rejectionReason?: string | null;
  additionalInformationMessage?: string | null;
  reference?: string | null;
  message?: string;
  error?: string;
};

const FINAL_STATUSES: readonly KycStatus[] = [
  "APPROVED",
  "REJECTED",
];

function isFinalStatus(status: KycStatus): boolean {
  return FINAL_STATUSES.includes(status);
}

function formatDateTime(value?: string | null): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getToneClasses(
  tone: StatusConfig["tone"],
): {
  border: string;
  background: string;
  iconBackground: string;
  iconText: string;
  badge: string;
  title: string;
  description: string;
} {
  switch (tone) {
    case "violet":
      return {
        border: "border-violet-200",
        background: "bg-violet-50/70",
        iconBackground: "bg-violet-100",
        iconText: "text-violet-700",
        badge: "bg-violet-100 text-violet-700",
        title: "text-violet-950",
        description: "text-violet-900/70",
      };

    case "amber":
      return {
        border: "border-amber-200",
        background: "bg-amber-50/80",
        iconBackground: "bg-amber-100",
        iconText: "text-amber-700",
        badge: "bg-amber-100 text-amber-800",
        title: "text-amber-950",
        description: "text-amber-900/70",
      };

    case "emerald":
      return {
        border: "border-emerald-200",
        background: "bg-emerald-50/80",
        iconBackground: "bg-emerald-100",
        iconText: "text-emerald-700",
        badge: "bg-emerald-100 text-emerald-700",
        title: "text-emerald-950",
        description: "text-emerald-900/70",
      };

    case "red":
      return {
        border: "border-red-200",
        background: "bg-red-50/80",
        iconBackground: "bg-red-100",
        iconText: "text-red-700",
        badge: "bg-red-100 text-red-700",
        title: "text-red-950",
        description: "text-red-900/70",
      };

    case "slate":
    default:
      return {
        border: "border-slate-200",
        background: "bg-slate-50",
        iconBackground: "bg-white",
        iconText: "text-slate-700",
        badge: "bg-slate-200 text-slate-700",
        title: "text-slate-950",
        description: "text-slate-600",
      };
  }
}

function getStatusConfig(
  status: KycStatus,
  startKycHref: string,
  continueKycHref: string,
  dashboardHref: string,
): StatusConfig {
  switch (status) {
    case "NOT_STARTED":
      return {
        title: "Identity verification required",
        description:
          "Complete your KYC verification to unlock transfers, cards, withdrawals and other banking features.",
        badgeLabel: "Not started",
        icon: ShieldAlert,
        tone: "slate",
        actionLabel: "Start verification",
        actionHref: startKycHref,
      };

    case "IN_PROGRESS":
      return {
        title: "Verification in progress",
        description:
          "Your KYC application has not been submitted yet. Continue from where you stopped.",
        badgeLabel: "In progress",
        icon: FileSearch,
        tone: "violet",
        actionLabel: "Continue verification",
        actionHref: continueKycHref,
      };

    case "SUBMITTED":
      return {
        title: "Verification submitted",
        description:
          "Your identity verification was submitted successfully and is waiting for review.",
        badgeLabel: "Submitted",
        icon: CheckCircle2,
        tone: "violet",
      };

    case "UNDER_REVIEW":
      return {
        title: "Verification under review",
        description:
          "Our compliance team is reviewing your information. You will be notified when a decision is available.",
        badgeLabel: "Under review",
        icon: Clock3,
        tone: "amber",
      };

    case "APPROVED":
      return {
        title: "Identity verified",
        description:
          "Your identity has been verified successfully. Your Novera account is now fully activated.",
        badgeLabel: "Verified",
        icon: ShieldCheck,
        tone: "emerald",
        actionLabel: "Go to dashboard",
        actionHref: dashboardHref,
      };

    case "REJECTED":
      return {
        title: "Verification unsuccessful",
        description:
          "We could not approve your verification. Review the reason below and submit a new application.",
        badgeLabel: "Rejected",
        icon: XCircle,
        tone: "red",
        actionLabel: "Try again",
        actionHref: startKycHref,
      };

    case "MORE_INFORMATION_REQUIRED":
      return {
        title: "Additional information required",
        description:
          "We need more information before we can complete your identity verification.",
        badgeLabel: "Action required",
        icon: AlertCircle,
        tone: "amber",
        actionLabel: "Update verification",
        actionHref: continueKycHref,
      };

    default:
      return {
        title: "Identity verification",
        description:
          "Check the current status of your identity verification.",
        badgeLabel: "Pending",
        icon: ShieldCheck,
        tone: "slate",
      };
  }
}

async function parseStatusResponse(
  response: Response,
): Promise<StatusApiPayload | null> {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  try {
    return (await response.json()) as StatusApiPayload;
  } catch {
    return null;
  }
}

function StatusTimeline({
  status,
}: {
  status: KycStatus;
}) {
  const steps = useMemo(
    () => [
      {
        label: "Information submitted",
        completed: [
          "SUBMITTED",
          "UNDER_REVIEW",
          "APPROVED",
          "REJECTED",
          "MORE_INFORMATION_REQUIRED",
        ].includes(status),
      },
      {
        label: "Compliance review",
        completed: [
          "UNDER_REVIEW",
          "APPROVED",
          "REJECTED",
          "MORE_INFORMATION_REQUIRED",
        ].includes(status),
      },
      {
        label:
          status === "REJECTED"
            ? "Decision issued"
            : status === "MORE_INFORMATION_REQUIRED"
              ? "More information requested"
              : "Verification completed",
        completed: ["APPROVED", "REJECTED", "MORE_INFORMATION_REQUIRED"].includes(
          status,
        ),
      },
    ],
    [status],
  );

  if (status === "NOT_STARTED" || status === "IN_PROGRESS") {
    return null;
  }

  return (
    <div className="rounded-[18px] border border-slate-200 bg-white p-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
        Verification progress
      </p>

      <div className="mt-4 space-y-0">
        {steps.map((step, index) => (
          <div
            key={step.label}
            className="relative flex items-start gap-3 pb-5 last:pb-0"
          >
            {index < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-[11px] top-6 h-[calc(100%-8px)] w-px",
                  step.completed ? "bg-emerald-300" : "bg-slate-200",
                )}
              />
            ) : null}

            <span
              className={cn(
                "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border",
                step.completed
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-slate-300 bg-white text-slate-400",
              )}
            >
              {step.completed ? (
                <CheckCircle2
                  aria-hidden="true"
                  className="size-3.5"
                />
              ) : (
                <span className="size-1.5 rounded-full bg-current" />
              )}
            </span>

            <div className="min-w-0 pt-0.5">
              <p
                className={cn(
                  "text-[10px] font-bold",
                  step.completed
                    ? "text-slate-900"
                    : "text-slate-400",
                )}
              >
                {step.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function KycStatusCard({
  status,
  initialData = null,
  statusEndpoint = "/api/kyc/status",
  pollInterval = 15000,
  enablePolling = true,
  autoRedirectOnApproved = false,
  approvedRedirectHref = "/dashboard",
  dashboardHref = "/dashboard",
  startKycHref = "/kyc/personal-information",
  continueKycHref = "/kyc",
  helpHref = "/help",
  className,
  compact = false,
  onStatusChange,
  onApproved,
}: KycStatusCardProps) {
  const [data, setData] = useState<KycStatusResponse>(() => {
    if (initialData) {
      return initialData;
    }

    return {
      status: status ?? "NOT_STARTED",
    };
  });

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentStatus = status ?? data.status;

  const config = useMemo(
    () =>
      getStatusConfig(
        currentStatus,
        startKycHref,
        continueKycHref,
        dashboardHref,
      ),
    [
      continueKycHref,
      currentStatus,
      dashboardHref,
      startKycHref,
    ],
  );

  const tone = getToneClasses(config.tone);
  const StatusIcon = config.icon;

  const fetchStatus = useCallback(
    async (showLoading = false) => {
      if (showLoading) {
        setIsRefreshing(true);
      }

      try {
        const response = await fetch(statusEndpoint, {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        });

        const payload = await parseStatusResponse(response);

        if (!response.ok || !payload?.status) {
          throw new Error(
            payload?.message ??
              payload?.error ??
              "Unable to retrieve your verification status.",
          );
        }

        const nextData: KycStatusResponse = {
          status: payload.status,
          submittedAt: payload.submittedAt ?? null,
          reviewedAt: payload.reviewedAt ?? null,
          approvedAt: payload.approvedAt ?? null,
          rejectedAt: payload.rejectedAt ?? null,
          rejectionReason: payload.rejectionReason ?? null,
          additionalInformationMessage:
            payload.additionalInformationMessage ?? null,
          reference: payload.reference ?? null,
        };

        setData(nextData);
        setError(null);

        await onStatusChange?.(nextData);

        if (nextData.status === "APPROVED") {
          await onApproved?.(nextData);

          if (autoRedirectOnApproved) {
            window.location.assign(approvedRedirectHref);
          }
        }
      } catch (fetchError) {
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Unable to retrieve your verification status.",
        );
      } finally {
        if (showLoading) {
          setIsRefreshing(false);
        }
      }
    },
    [
      approvedRedirectHref,
      autoRedirectOnApproved,
      onApproved,
      onStatusChange,
      statusEndpoint,
    ],
  );

  useEffect(() => {
    if (!enablePolling || status) {
      return;
    }

    void fetchStatus(false);

    if (isFinalStatus(data.status)) {
      return;
    }

    const timer = window.setInterval(() => {
      void fetchStatus(false);
    }, Math.max(pollInterval, 5000));

    return () => {
      window.clearInterval(timer);
    };
  }, [
    data.status,
    enablePolling,
    fetchStatus,
    pollInterval,
    status,
  ]);

  const timestamp =
    currentStatus === "APPROVED"
      ? formatDateTime(data.approvedAt)
      : currentStatus === "REJECTED"
        ? formatDateTime(data.rejectedAt)
        : currentStatus === "UNDER_REVIEW"
          ? formatDateTime(data.reviewedAt)
          : formatDateTime(data.submittedAt);

  const detailMessage =
    currentStatus === "REJECTED"
      ? data.rejectionReason
      : currentStatus === "MORE_INFORMATION_REQUIRED"
        ? data.additionalInformationMessage
        : null;

  return (
    <section
      aria-live="polite"
      className={cn(
        [
          "overflow-hidden rounded-[22px]",
          "border bg-white",
          "shadow-[0_14px_40px_rgba(15,23,42,0.05)]",
        ],
        tone.border,
        className,
      )}
    >
      <div
        className={cn(
          "border-b px-4 py-5 sm:px-6",
          tone.border,
          tone.background,
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-[16px]",
                tone.iconBackground,
                tone.iconText,
              )}
            >
              <StatusIcon
                aria-hidden="true"
                className="size-6"
              />
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className={cn(
                    "text-[16px] font-extrabold tracking-[-0.025em]",
                    tone.title,
                  )}
                >
                  {config.title}
                </h2>

                <span
                  className={cn(
                    "inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold",
                    tone.badge,
                  )}
                >
                  {config.badgeLabel}
                </span>
              </div>

              <p
                className={cn(
                  "mt-1.5 max-w-2xl text-[10px] leading-4",
                  tone.description,
                )}
              >
                {config.description}
              </p>
            </div>
          </div>

          {!status ? (
            <button
              type="button"
              disabled={isRefreshing}
              onClick={() => {
                void fetchStatus(true);
              }}
              aria-label="Refresh verification status"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/80 text-slate-700 shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isRefreshing ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              ) : (
                <RefreshCw
                  aria-hidden="true"
                  className="size-4"
                />
              )}
            </button>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          "space-y-5 p-4 sm:p-6",
          compact && "space-y-4",
        )}
      >
        {detailMessage ? (
          <div
            className={cn(
              "rounded-[16px] border p-4",
              currentStatus === "REJECTED"
                ? "border-red-200 bg-red-50"
                : "border-amber-200 bg-amber-50",
            )}
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                aria-hidden="true"
                className={cn(
                  "mt-0.5 size-4 shrink-0",
                  currentStatus === "REJECTED"
                    ? "text-red-700"
                    : "text-amber-700",
                )}
              />

              <div className="min-w-0">
                <p
                  className={cn(
                    "text-[10px] font-bold",
                    currentStatus === "REJECTED"
                      ? "text-red-950"
                      : "text-amber-950",
                  )}
                >
                  {currentStatus === "REJECTED"
                    ? "Reason for rejection"
                    : "Information requested"}
                </p>

                <p
                  className={cn(
                    "mt-1 text-[9px] leading-4",
                    currentStatus === "REJECTED"
                      ? "text-red-900/75"
                      : "text-amber-900/75",
                  )}
                >
                  {detailMessage}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {(timestamp || data.reference) ? (
          <div className="grid gap-3 rounded-[16px] border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            {timestamp ? (
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Last update
                </p>

                <p className="mt-1 text-[10px] font-bold text-slate-900">
                  {timestamp}
                </p>
              </div>
            ) : null}

            {data.reference ? (
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Reference
                </p>

                <p className="mt-1 break-all text-[10px] font-bold text-slate-900">
                  {data.reference}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        {!compact ? (
          <StatusTimeline status={currentStatus} />
        ) : null}

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[16px] border border-red-200 bg-red-50 p-3.5 text-red-700"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />

            <div className="min-w-0">
              <p className="text-[10px] font-medium leading-4">
                {error}
              </p>

              <button
                type="button"
                onClick={() => {
                  void fetchStatus(true);
                }}
                className="mt-2 text-[9px] font-bold underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-2.5 sm:flex-row">
          {config.actionLabel && config.actionHref ? (
            <Link
              href={config.actionHref}
              className={cn(
                [
                  "inline-flex min-h-12 flex-1",
                  "items-center justify-center gap-2",
                  "rounded-[15px] px-4",
                  "text-[11px] font-bold text-white",
                  "transition duration-200",
                  "focus-visible:outline-none",
                  "focus-visible:ring-2",
                  "focus-visible:ring-violet-500",
                  "focus-visible:ring-offset-2",
                ],
                currentStatus === "APPROVED"
                  ? "bg-emerald-600 shadow-[0_10px_24px_rgba(5,150,105,0.22)] hover:bg-emerald-700"
                  : currentStatus === "REJECTED"
                    ? "bg-red-600 shadow-[0_10px_24px_rgba(220,38,38,0.2)] hover:bg-red-700"
                    : "bg-gradient-to-r from-violet-700 via-indigo-600 to-blue-600 shadow-[0_10px_24px_rgba(79,70,229,0.22)] hover:-translate-y-0.5",
              )}
            >
              {config.actionLabel}
              <ArrowRight
                aria-hidden="true"
                className="size-4"
              />
            </Link>
          ) : null}

          <Link
            href={helpHref}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[15px] border border-slate-200 bg-white px-4 text-[11px] font-bold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40"
          >
            <HelpCircle
              aria-hidden="true"
              className="size-4"
            />
            Need help?
          </Link>
        </div>

        <div className="flex items-start gap-3 rounded-[16px] border border-emerald-100 bg-emerald-50/70 p-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <ShieldCheck
              aria-hidden="true"
              className="size-4"
            />
          </span>

          <div>
            <p className="text-[10px] font-bold text-emerald-950">
              Secure identity verification
            </p>

            <p className="mt-1 text-[9px] leading-4 text-emerald-900/75">
              Your personal information and documents are protected and used
              only for verification, fraud prevention and regulatory
              compliance.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default KycStatusCard;