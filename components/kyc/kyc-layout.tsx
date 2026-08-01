"use client";

import {
  ArrowLeft,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type {
  ReactNode,
} from "react";

import { cn } from "@/lib/utils";

/* =========================================================
 * TYPES
 * ======================================================= */

export type KycLayoutProps = {
  /**
   * Main content displayed inside the KYC page.
   */
  children: ReactNode;

  /**
   * Progress component displayed below the KYC header.
   *
   * Example:
   * <KycProgress currentStep={1} />
   */
  progress?: ReactNode;

  /**
   * Main page heading.
   *
   * Example:
   * "Let's verify your identity"
   */
  title?: string;

  /**
   * Supporting text displayed under the heading.
   */
  description?: string;

  /**
   * Optional content displayed above the title.
   */
  eyebrow?: ReactNode;

  /**
   * Optional content displayed after the description
   * and before the main children.
   */
  headerContent?: ReactNode;

  /**
   * Optional custom page actions.
   *
   * When provided, they replace the default primary
   * and secondary buttons.
   */
  actions?: ReactNode;

  /**
   * Main button label.
   */
  primaryActionLabel?: string;

  /**
   * Main button loading label.
   */
  primaryActionLoadingLabel?: string;

  /**
   * Main button callback.
   */
  onPrimaryAction?: () => void | Promise<void>;

  /**
   * Disables the main action.
   */
  primaryActionDisabled?: boolean;

  /**
   * Displays a loading state on the main action.
   */
  primaryActionLoading?: boolean;

  /**
   * Optional internal route for the main button.
   *
   * Use either primaryActionHref or onPrimaryAction,
   * not both.
   */
  primaryActionHref?: string;

  /**
   * Secondary button label.
   */
  secondaryActionLabel?: string;

  /**
   * Secondary button callback.
   */
  onSecondaryAction?: () => void | Promise<void>;

  /**
   * Optional internal route for the secondary button.
   */
  secondaryActionHref?: string;

  /**
   * Route used by the back button.
   *
   * When omitted, router.back() is used.
   */
  backHref?: string;

  /**
   * Custom back button callback.
   */
  onBack?: () => void;

  /**
   * Accessible label for the back button.
   */
  backLabel?: string;

  /**
   * Shows or hides the top back button.
   */
  showBackButton?: boolean;

  /**
   * Shows or hides the security icon.
   */
  showSecurityIcon?: boolean;

  /**
   * Text displayed in the top bar.
   */
  topBarTitle?: string;

  /**
   * Makes the action area sticky on mobile.
   */
  stickyActions?: boolean;

  /**
   * Controls the width of the KYC content.
   */
  contentSize?: "small" | "medium" | "large";

  className?: string;
  containerClassName?: string;
  contentClassName?: string;
  actionsClassName?: string;
};

/* =========================================================
 * HELPERS
 * ======================================================= */

function isSafeInternalPath(
  value: string | null | undefined,
): value is string {
  if (!value) {
    return false;
  }

  return (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !value.includes("\r") &&
    !value.includes("\n")
  );
}

function getContentWidth(
  contentSize: KycLayoutProps["contentSize"],
): string {
  switch (contentSize) {
    case "small":
      return "max-w-xl";

    case "large":
      return "max-w-5xl";

    case "medium":
    default:
      return "max-w-3xl";
  }
}

/* =========================================================
 * ACTION BUTTONS
 * ======================================================= */

type KycPrimaryActionProps = {
  label: string;
  loadingLabel: string;
  loading: boolean;
  disabled: boolean;
  href?: string;
  onClick?: () => void | Promise<void>;
};

function KycPrimaryAction({
  label,
  loadingLabel,
  loading,
  disabled,
  href,
  onClick,
}: KycPrimaryActionProps) {
  const className = cn(
    [
      "inline-flex min-h-13 w-full",
      "items-center justify-center gap-2",
      "rounded-[16px] px-5",
      "text-[14px] font-bold text-white",
      "shadow-[0_12px_30px_rgba(79,70,229,0.22)]",
      "transition duration-200",
      "focus-visible:outline-none",
      "focus-visible:ring-2",
      "focus-visible:ring-violet-500",
      "focus-visible:ring-offset-2",
    ],
    disabled || loading
      ? [
          "cursor-not-allowed",
          "bg-slate-300",
          "shadow-none",
        ]
      : [
          "bg-gradient-to-r",
          "from-violet-700",
          "via-indigo-600",
          "to-blue-600",
          "hover:-translate-y-0.5",
          "hover:shadow-[0_16px_36px_rgba(79,70,229,0.28)]",
          "active:translate-y-0",
        ],
  );

  if (
    href &&
    isSafeInternalPath(href) &&
    !disabled &&
    !loading
  ) {
    return (
      <Link
        href={href}
        className={className}
      >
        {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={() => {
        if (
          disabled ||
          loading ||
          !onClick
        ) {
          return;
        }

        void onClick();
      }}
      className={className}
    >
      {loading ? (
        <>
          <LoaderCircle
            aria-hidden="true"
            className="size-[18px] animate-spin"
            strokeWidth={2}
          />

          <span>{loadingLabel}</span>
        </>
      ) : (
        label
      )}
    </button>
  );
}

type KycSecondaryActionProps = {
  label: string;
  href?: string;
  onClick?: () => void | Promise<void>;
};

function KycSecondaryAction({
  label,
  href,
  onClick,
}: KycSecondaryActionProps) {
  const className = [
    "inline-flex min-h-11 w-full",
    "items-center justify-center",
    "rounded-[14px] px-4",
    "text-[13px] font-bold",
    "text-violet-700",
    "transition duration-200",
    "hover:bg-violet-50",
    "focus-visible:outline-none",
    "focus-visible:ring-2",
    "focus-visible:ring-violet-500/35",
  ].join(" ");

  if (
    href &&
    isSafeInternalPath(href)
  ) {
    return (
      <Link
        href={href}
        className={className}
      >
        {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (onClick) {
          void onClick();
        }
      }}
      className={className}
    >
      {label}
    </button>
  );
}

/* =========================================================
 * MAIN COMPONENT
 * ======================================================= */

export function KycLayout({
  children,
  progress,
  title,
  description,
  eyebrow,
  headerContent,
  actions,
  primaryActionLabel,
  primaryActionLoadingLabel = "Please wait…",
  onPrimaryAction,
  primaryActionDisabled = false,
  primaryActionLoading = false,
  primaryActionHref,
  secondaryActionLabel,
  onSecondaryAction,
  secondaryActionHref,
  backHref,
  onBack,
  backLabel = "Go back",
  showBackButton = true,
  showSecurityIcon = true,
  topBarTitle = "KYC Verification",
  stickyActions = false,
  contentSize = "medium",
  className,
  containerClassName,
  contentClassName,
  actionsClassName,
}: KycLayoutProps) {
  const router = useRouter();

  const hasDefaultActions =
    Boolean(primaryActionLabel) ||
    Boolean(secondaryActionLabel);

  const hasActions =
    Boolean(actions) ||
    hasDefaultActions;

  function handleBack(): void {
    if (onBack) {
      onBack();
      return;
    }

    router.back();
  }

  return (
    <section
      className={cn(
        [
          "relative min-h-full",
          "w-full bg-slate-50",
          "pb-[calc(96px+env(safe-area-inset-bottom))]",
          "lg:pb-10",
        ],
        className,
      )}
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 top-10 size-64 rounded-full bg-violet-100/45 blur-3xl" />

        <div className="absolute -right-28 top-52 size-72 rounded-full bg-blue-100/45 blur-3xl" />
      </div>

      <div
        className={cn(
          [
            "relative mx-auto w-full",
            "px-4 pb-8 pt-4",
            "sm:px-6 sm:pt-6",
            "lg:px-8 lg:py-10",
          ],
          getContentWidth(contentSize),
          containerClassName,
        )}
      >
        <div
          className={[
            "relative overflow-hidden",
            "rounded-[26px]",
            "border border-slate-200/80",
            "bg-white",
            "shadow-[0_20px_60px_rgba(15,23,42,0.07)]",
          ].join(" ")}
        >
          {/* =================================================
           * TOP BAR
           * =============================================== */}

          <header
            className={[
              "relative flex min-h-[72px]",
              "items-center justify-between",
              "border-b border-slate-100",
              "px-4",
              "sm:min-h-[78px] sm:px-6",
            ].join(" ")}
          >
            <div className="flex min-w-10 items-center justify-start">
              {showBackButton ? (
                backHref &&
                isSafeInternalPath(backHref) ? (
                  <Link
                    href={backHref}
                    aria-label={backLabel}
                    className={[
                      "inline-flex size-10",
                      "items-center justify-center",
                      "rounded-full",
                      "border border-slate-200",
                      "bg-white text-violet-700",
                      "shadow-sm",
                      "transition duration-200",
                      "hover:border-violet-200",
                      "hover:bg-violet-50",
                      "focus-visible:outline-none",
                      "focus-visible:ring-2",
                      "focus-visible:ring-violet-500/35",
                    ].join(" ")}
                  >
                    <ArrowLeft
                      aria-hidden="true"
                      className="size-5"
                      strokeWidth={2}
                    />
                  </Link>
                ) : (
                  <button
                    type="button"
                    aria-label={backLabel}
                    onClick={handleBack}
                    className={[
                      "inline-flex size-10",
                      "items-center justify-center",
                      "rounded-full",
                      "border border-slate-200",
                      "bg-white text-violet-700",
                      "shadow-sm",
                      "transition duration-200",
                      "hover:border-violet-200",
                      "hover:bg-violet-50",
                      "focus-visible:outline-none",
                      "focus-visible:ring-2",
                      "focus-visible:ring-violet-500/35",
                    ].join(" ")}
                  >
                    <ArrowLeft
                      aria-hidden="true"
                      className="size-5"
                      strokeWidth={2}
                    />
                  </button>
                )
              ) : (
                <span className="size-10" />
              )}
            </div>

            <p
              className={[
                "absolute left-1/2 top-1/2",
                "-translate-x-1/2 -translate-y-1/2",
                "max-w-[60%] truncate",
                "text-center text-[15px]",
                "font-extrabold tracking-[-0.02em]",
                "text-slate-950",
                "sm:text-[16px]",
              ].join(" ")}
            >
              {topBarTitle}
            </p>

            <div className="flex min-w-10 items-center justify-end">
              {showSecurityIcon ? (
                <span
                  aria-label="Secure identity verification"
                  title="Secure identity verification"
                  className={[
                    "inline-flex size-10",
                    "items-center justify-center",
                    "rounded-full",
                    "bg-violet-50",
                    "text-violet-700",
                  ].join(" ")}
                >
                  <ShieldCheck
                    aria-hidden="true"
                    className="size-[21px]"
                    strokeWidth={2}
                  />
                </span>
              ) : (
                <span className="size-10" />
              )}
            </div>
          </header>

          {/* =================================================
           * PROGRESS
           * =============================================== */}

          {progress ? (
            <div className="border-b border-slate-100 px-4 py-5 sm:px-7 sm:py-6">
              {progress}
            </div>
          ) : null}

          {/* =================================================
           * MAIN CONTENT
           * =============================================== */}

          <div
            className={cn(
              [
                "px-5 py-6",
                "sm:px-8 sm:py-8",
                "lg:px-10",
              ],
              contentClassName,
            )}
          >
            {eyebrow ? (
              <div className="mb-3">
                {eyebrow}
              </div>
            ) : null}

            {title || description ? (
              <div className="mb-7">
                {title ? (
                  <h1
                    className={[
                      "text-[24px] font-extrabold",
                      "tracking-[-0.035em]",
                      "text-slate-950",
                      "sm:text-[28px]",
                    ].join(" ")}
                  >
                    {title}
                  </h1>
                ) : null}

                {description ? (
                  <p
                    className={[
                      "mt-2 max-w-2xl",
                      "text-[13px] leading-6",
                      "text-slate-500",
                      "sm:text-[14px]",
                    ].join(" ")}
                  >
                    {description}
                  </p>
                ) : null}

                {headerContent ? (
                  <div className="mt-4">
                    {headerContent}
                  </div>
                ) : null}
              </div>
            ) : null}

            {children}
          </div>

          {/* =================================================
           * ACTIONS
           * =============================================== */}

          {hasActions ? (
            <div
              className={cn(
                [
                  "border-t border-slate-100",
                  "bg-white/95",
                  "px-5 py-5",
                  "backdrop-blur-xl",
                  "sm:px-8",
                  "lg:px-10",
                ],
                stickyActions && [
                  "sticky bottom-0 z-20",
                  "pb-[calc(20px+env(safe-area-inset-bottom))]",
                ],
                actionsClassName,
              )}
            >
              {actions ? (
                actions
              ) : (
                <div className="space-y-2.5">
                  {primaryActionLabel ? (
                    <KycPrimaryAction
                      label={primaryActionLabel}
                      loadingLabel={
                        primaryActionLoadingLabel
                      }
                      loading={
                        primaryActionLoading
                      }
                      disabled={
                        primaryActionDisabled
                      }
                      href={
                        primaryActionHref
                      }
                      onClick={
                        onPrimaryAction
                      }
                    />
                  ) : null}

                  {secondaryActionLabel ? (
                    <KycSecondaryAction
                      label={
                        secondaryActionLabel
                      }
                      href={
                        secondaryActionHref
                      }
                      onClick={
                        onSecondaryAction
                      }
                    />
                  ) : null}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default KycLayout;