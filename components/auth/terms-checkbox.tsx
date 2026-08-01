"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
} from "react";

import { cn } from "@/lib/utils";

type TermsCheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> & {
  label?: string;
  termsLabel?: string;
  privacyLabel?: string;
  termsHref?: string;
  privacyHref?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
};

export const TermsCheckbox = forwardRef<
  HTMLInputElement,
  TermsCheckboxProps
>(function TermsCheckbox(
  {
    id,
    name = "acceptTerms",
    label = "I agree to the",
    termsLabel = "Terms of Service",
    privacyLabel = "Privacy Policy",
    termsHref = "/terms",
    privacyHref = "/privacy-policy",
    error,
    hint,
    required = false,
    disabled = false,
    className,
    containerClassName,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const checkboxId = id ?? `${generatedId}-terms`;
  const errorId = `${checkboxId}-error`;
  const hintId = `${checkboxId}-hint`;

  const describedBy = error
    ? errorId
    : hint
      ? hintId
      : undefined;

  return (
    <div
      className={cn(
        "w-full",
        containerClassName,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="relative mt-0.5 size-5 shrink-0">
          <input
            {...props}
            ref={ref}
            id={checkboxId}
            name={name}
            type="checkbox"
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={cn(
              [
                "peer absolute inset-0 z-10",
                "size-5 cursor-pointer appearance-none",
                "rounded-[6px] border bg-white",
                "transition duration-150",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-offset-2",
                "disabled:cursor-not-allowed",
                "disabled:opacity-60",
              ],
              error
                ? [
                    "border-red-500",
                    "focus-visible:ring-red-500/25",
                  ]
                : [
                    "border-slate-300",
                    "hover:border-blue-500",
                    "checked:border-blue-600",
                    "checked:bg-blue-600",
                    "focus-visible:ring-blue-500/25",
                  ],
              className,
            )}
          />

          <Check
            aria-hidden="true"
            strokeWidth={3}
            className={[
              "pointer-events-none absolute",
              "left-1/2 top-1/2 z-20",
              "size-3.5",
              "-translate-x-1/2 -translate-y-1/2",
              "text-white opacity-0",
              "transition-opacity duration-150",
              "peer-checked:opacity-100",
            ].join(" ")}
          />
        </div>

        <p
          className={cn(
            "min-w-0 text-[12px] leading-[19px]",
            disabled
              ? "text-slate-400"
              : "text-slate-600",
          )}
        >
          <label
            htmlFor={checkboxId}
            className={cn(
              disabled
                ? "cursor-not-allowed"
                : "cursor-pointer",
            )}
          >
            {label}{" "}
          </label>

          <Link
            href={termsHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${termsLabel} — opens in a new tab`}
            className={[
              "font-semibold text-blue-700",
              "underline decoration-blue-700/30",
              "underline-offset-2",
              "transition-colors",
              "hover:text-blue-800",
              "hover:decoration-blue-800",
              "focus-visible:rounded-sm",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-blue-500/30",
            ].join(" ")}
          >
            {termsLabel}
          </Link>

          <span> and </span>

          <Link
            href={privacyHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${privacyLabel} — opens in a new tab`}
            className={[
              "font-semibold text-blue-700",
              "underline decoration-blue-700/30",
              "underline-offset-2",
              "transition-colors",
              "hover:text-blue-800",
              "hover:decoration-blue-800",
              "focus-visible:rounded-sm",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-blue-500/30",
            ].join(" ")}
          >
            {privacyLabel}
          </Link>

          <span>.</span>

          {required ? (
            <>
              <span
                aria-hidden="true"
                className="ml-1 text-red-500"
              >
                *
              </span>

              <span className="sr-only">
                This field is required.
              </span>
            </>
          ) : null}
        </p>
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="ml-8 mt-1.5 text-[12px] leading-5 text-red-600"
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={hintId}
          className="ml-8 mt-1.5 text-[12px] leading-5 text-slate-500"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
});

TermsCheckbox.displayName = "TermsCheckbox";