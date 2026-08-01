"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";

import { cn } from "@/lib/utils";

/* =========================================================
 * TYPES
 * ======================================================= */

export type KycStepId =
  | "personal-information"
  | "documents"
  | "selfie"
  | "review";

export type KycStepStatus =
  | "completed"
  | "current"
  | "upcoming";

export type KycProgressStep = {
  /**
   * Unique identifier for the KYC step.
   */
  id: KycStepId;

  /**
   * Short label displayed under the step circle.
   */
  label: string;

  /**
   * Internal route associated with the step.
   */
  href: string;

  /**
   * Optional accessible description.
   */
  description?: string;
};

export type KycProgressProps = {
  /**
   * Current step.
   *
   * It may be provided as:
   * - a step ID;
   * - a step number from 1 to 4.
   *
   * When omitted, the component detects the current step
   * from the current pathname.
   */
  currentStep?: KycStepId | 1 | 2 | 3 | 4;

  /**
   * Custom list of KYC steps.
   */
  steps?: readonly KycProgressStep[];

  /**
   * Allows navigation to already completed steps.
   */
  allowCompletedNavigation?: boolean;

  /**
   * Allows navigation to upcoming steps.
   *
   * This should generally remain false in production.
   */
  allowUpcomingNavigation?: boolean;

  /**
   * Displays the labels under the numbered circles.
   */
  showLabels?: boolean;

  /**
   * Displays a compact version.
   */
  compact?: boolean;

  /**
   * Called when a navigable step is selected.
   */
  onStepClick?: (
    step: KycProgressStep,
    status: KycStepStatus,
  ) => void;

  className?: string;
  listClassName?: string;
};

/* =========================================================
 * DEFAULT STEPS
 * ======================================================= */

export const DEFAULT_KYC_STEPS: readonly KycProgressStep[] = [
  {
    id: "personal-information",
    label: "Personal Info",
    href: "/kyc/personal-information",
    description: "Personal and residential information",
  },
  {
    id: "documents",
    label: "ID Documents",
    href: "/kyc/documents",
    description: "Identity document upload",
  },
  {
    id: "selfie",
    label: "Selfie",
    href: "/kyc/selfie",
    description: "Identity selfie verification",
  },
  {
    id: "review",
    label: "Review",
    href: "/kyc/review",
    description: "Review and submit verification",
  },
] as const;

/* =========================================================
 * HELPERS
 * ======================================================= */

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") {
    return "/";
  }

  return pathname.replace(/\/+$/, "");
}

function routeMatches(
  pathname: string,
  route: string,
): boolean {
  const normalizedPathname =
    normalizePathname(pathname);

  const normalizedRoute =
    normalizePathname(route);

  return (
    normalizedPathname === normalizedRoute ||
    normalizedPathname.startsWith(
      `${normalizedRoute}/`,
    )
  );
}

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

function getCurrentStepIndex(
  currentStep: KycProgressProps["currentStep"],
  pathname: string,
  steps: readonly KycProgressStep[],
): number {
  if (typeof currentStep === "number") {
    return Math.min(
      Math.max(currentStep - 1, 0),
      steps.length - 1,
    );
  }

  if (typeof currentStep === "string") {
    const explicitIndex = steps.findIndex(
      (step) => step.id === currentStep,
    );

    if (explicitIndex >= 0) {
      return explicitIndex;
    }
  }

  const routeIndex = steps.findIndex((step) =>
    routeMatches(pathname, step.href),
  );

  if (routeIndex >= 0) {
    return routeIndex;
  }

  /*
   * Special KYC routes that logically come after Review.
   * Review remains visually selected because the visible
   * four-step verification flow is already complete.
   */
  if (
    routeMatches(pathname, "/kyc/pending") ||
    routeMatches(pathname, "/kyc/verified")
  ) {
    return Math.max(steps.length - 1, 0);
  }

  return 0;
}

function getStepStatus(
  stepIndex: number,
  currentStepIndex: number,
): KycStepStatus {
  if (stepIndex < currentStepIndex) {
    return "completed";
  }

  if (stepIndex === currentStepIndex) {
    return "current";
  }

  return "upcoming";
}

function getStepAccessibilityLabel(
  step: KycProgressStep,
  stepIndex: number,
  status: KycStepStatus,
): string {
  const position = `Step ${stepIndex + 1}: ${step.label}`;

  switch (status) {
    case "completed":
      return `${position}, completed`;

    case "current":
      return `${position}, current step`;

    case "upcoming":
    default:
      return `${position}, upcoming step`;
  }
}

/* =========================================================
 * STEP CIRCLE
 * ======================================================= */

type StepCircleProps = {
  number: number;
  status: KycStepStatus;
  compact: boolean;
};

function StepCircle({
  number,
  status,
  compact,
}: StepCircleProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        [
          "relative z-10",
          "flex shrink-0 items-center justify-center",
          "rounded-full border",
          "font-bold",
          "transition duration-200",
        ],
        compact
          ? "size-7 text-[10px]"
          : "size-8 text-[11px] sm:size-9 sm:text-[12px]",
        status === "completed" && [
          "border-violet-600",
          "bg-gradient-to-br",
          "from-violet-700",
          "via-indigo-600",
          "to-blue-600",
          "text-white",
          "shadow-[0_6px_16px_rgba(79,70,229,0.22)]",
        ],
        status === "current" && [
          "border-violet-600",
          "bg-gradient-to-br",
          "from-violet-700",
          "via-indigo-600",
          "to-blue-600",
          "text-white",
          "shadow-[0_7px_18px_rgba(79,70,229,0.26)]",
          "ring-4 ring-violet-100",
        ],
        status === "upcoming" && [
          "border-slate-300",
          "bg-white",
          "text-slate-500",
          "shadow-sm",
        ],
      )}
    >
      {status === "completed" ? (
        <Check
          className={cn(
            compact ? "size-3.5" : "size-4",
          )}
          strokeWidth={2.6}
        />
      ) : (
        number
      )}
    </span>
  );
}

/* =========================================================
 * CONNECTOR
 * ======================================================= */

type StepConnectorProps = {
  completed: boolean;
  compact: boolean;
};

function StepConnector({
  completed,
  compact,
}: StepConnectorProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        [
          "absolute",
          "top-0",
          "left-1/2",
          "z-0",
          "h-px",
          "w-full",
          "translate-y-1/2",
        ],
        compact
          ? "mt-[13px]"
          : "mt-[15px] sm:mt-[17px]",
        completed
          ? "bg-gradient-to-r from-violet-600 to-indigo-500"
          : "bg-slate-200",
      )}
    />
  );
}

/* =========================================================
 * STEP CONTENT
 * ======================================================= */

type StepContentProps = {
  step: KycProgressStep;
  stepIndex: number;
  status: KycStepStatus;
  compact: boolean;
  showLabels: boolean;
};

function StepContent({
  step,
  stepIndex,
  status,
  compact,
  showLabels,
}: StepContentProps) {
  return (
    <span className="flex min-w-0 flex-col items-center">
      <StepCircle
        number={stepIndex + 1}
        status={status}
        compact={compact}
      />

      {showLabels ? (
        <span
          className={cn(
            [
              "mt-2 block",
              "w-full",
              "text-center",
              "font-medium",
              "leading-tight",
              "transition-colors duration-200",
            ],
            compact
              ? "text-[8px] sm:text-[9px]"
              : "text-[9px] sm:text-[10px] lg:text-[11px]",
            status === "completed" &&
              "text-violet-700",
            status === "current" &&
              "font-bold text-violet-700",
            status === "upcoming" &&
              "text-slate-500",
          )}
        >
          {step.label}
        </span>
      ) : null}
    </span>
  );
}

/* =========================================================
 * NAVIGABLE STEP
 * ======================================================= */

type NavigableStepProps = {
  step: KycProgressStep;
  stepIndex: number;
  status: KycStepStatus;
  compact: boolean;
  showLabels: boolean;
  onClick?: (
    step: KycProgressStep,
    status: KycStepStatus,
  ) => void;
};

function NavigableStep({
  step,
  stepIndex,
  status,
  compact,
  showLabels,
  onClick,
}: NavigableStepProps) {
  return (
    <Link
      href={step.href}
      aria-label={getStepAccessibilityLabel(
        step,
        stepIndex,
        status,
      )}
      title={step.description}
      onClick={() => {
        onClick?.(step, status);
      }}
      className={cn(
        [
          "relative z-10",
          "block w-full",
          "rounded-xl",
          "focus-visible:outline-none",
          "focus-visible:ring-2",
          "focus-visible:ring-violet-500/40",
          "focus-visible:ring-offset-2",
        ],
        status !== "current" &&
          "group",
      )}
    >
      <span
        className={cn(
          [
            "block rounded-xl",
            "transition duration-200",
          ],
          status !== "current" && [
            "group-hover:-translate-y-0.5",
          ],
        )}
      >
        <StepContent
          step={step}
          stepIndex={stepIndex}
          status={status}
          compact={compact}
          showLabels={showLabels}
        />
      </span>
    </Link>
  );
}

/* =========================================================
 * STATIC STEP
 * ======================================================= */

type StaticStepProps = {
  step: KycProgressStep;
  stepIndex: number;
  status: KycStepStatus;
  compact: boolean;
  showLabels: boolean;
};

function StaticStep({
  step,
  stepIndex,
  status,
  compact,
  showLabels,
}: StaticStepProps) {
  return (
    <div
      aria-label={getStepAccessibilityLabel(
        step,
        stepIndex,
        status,
      )}
      aria-current={
        status === "current"
          ? "step"
          : undefined
      }
      title={step.description}
      className="relative z-10 w-full"
    >
      <StepContent
        step={step}
        stepIndex={stepIndex}
        status={status}
        compact={compact}
        showLabels={showLabels}
      />
    </div>
  );
}

/* =========================================================
 * MAIN COMPONENT
 * ======================================================= */

export function KycProgress({
  currentStep,
  steps = DEFAULT_KYC_STEPS,
  allowCompletedNavigation = true,
  allowUpcomingNavigation = false,
  showLabels = true,
  compact = false,
  onStepClick,
  className,
  listClassName,
}: KycProgressProps) {
  const pathname = usePathname() ?? "/kyc";

  const safeSteps = steps.filter(
    (step) =>
      step.id &&
      step.label &&
      isSafeInternalPath(step.href),
  );

  const currentStepIndex = getCurrentStepIndex(
    currentStep,
    pathname,
    safeSteps,
  );

  if (safeSteps.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="KYC verification progress"
      className={cn(
        "w-full",
        className,
      )}
    >
      <ol
        className={cn(
          [
            "grid w-full",
            "grid-cols-4",
            "items-start",
          ],
          listClassName,
        )}
      >
        {safeSteps.map((step, stepIndex) => {
          const status = getStepStatus(
            stepIndex,
            currentStepIndex,
          );

          const completed =
            stepIndex < currentStepIndex;

          const canNavigate =
            status === "completed"
              ? allowCompletedNavigation
              : status === "upcoming"
                ? allowUpcomingNavigation
                : false;

          return (
            <li
              key={step.id}
              className="relative min-w-0"
            >
              {stepIndex <
              safeSteps.length - 1 ? (
                <StepConnector
                  completed={completed}
                  compact={compact}
                />
              ) : null}

              <div
                className={cn(
                  [
                    "relative",
                    "flex justify-center",
                    "px-1",
                  ],
                  compact
                    ? "min-h-10"
                    : "min-h-12",
                )}
              >
                {canNavigate ? (
                  <NavigableStep
                    step={step}
                    stepIndex={stepIndex}
                    status={status}
                    compact={compact}
                    showLabels={showLabels}
                    onClick={onStepClick}
                  />
                ) : (
                  <StaticStep
                    step={step}
                    stepIndex={stepIndex}
                    status={status}
                    compact={compact}
                    showLabels={showLabels}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="sr-only" aria-live="polite">
        Step {currentStepIndex + 1} of{" "}
        {safeSteps.length}:{" "}
        {safeSteps[currentStepIndex]?.label}
      </p>
    </nav>
  );
}

export default KycProgress;