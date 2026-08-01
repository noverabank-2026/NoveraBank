"use client";

import {
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react";
import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> & {
  label?: string;
  error?: string;
  helperText?: string;
  containerClassName?: string;
  inputWrapperClassName?: string;
  inputClassName?: string;
  labelClassName?: string;
  leftIcon?: ReactNode;
  showStrengthIndicator?: boolean;
};

type PasswordStrength = {
  score: number;
  label: string;
};

function calculatePasswordStrength(
  password: string,
): PasswordStrength {
  if (!password) {
    return {
      score: 0,
      label: "",
    };
  }

  let score = 0;

  if (password.length >= 8) {
    score += 1;
  }

  if (password.length >= 12) {
    score += 1;
  }

  if (/[a-z]/.test(password)) {
    score += 1;
  }

  if (/[A-Z]/.test(password)) {
    score += 1;
  }

  if (/\d/.test(password)) {
    score += 1;
  }

  if (/[^A-Za-z0-9]/.test(password)) {
    score += 1;
  }

  if (score <= 2) {
    return {
      score: 1,
      label: "Weak",
    };
  }

  if (score <= 4) {
    return {
      score: 2,
      label: "Medium",
    };
  }

  if (score === 5) {
    return {
      score: 3,
      label: "Strong",
    };
  }

  return {
    score: 4,
    label: "Very strong",
  };
}

const PasswordInput = forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(
  (
    {
      id,
      name,
      label = "Password",
      error,
      helperText,
      containerClassName,
      inputWrapperClassName,
      inputClassName,
      labelClassName,
      leftIcon,
      disabled,
      required,
      autoComplete = "current-password",
      placeholder = "Enter your password",
      value,
      defaultValue,
      onChange,
      showStrengthIndicator = false,
      "aria-describedby": ariaDescribedBy,
      ...inputProps
    },
    ref,
  ) => {
    const generatedId = useId();

    const inputId =
      id ??
      name ??
      `password-input-${generatedId}`;

    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;
    const strengthId = `${inputId}-strength`;

    const [isPasswordVisible, setIsPasswordVisible] =
      useState(false);

    const [internalValue, setInternalValue] =
      useState(() => {
        if (typeof defaultValue === "string") {
          return defaultValue;
        }

        return "";
      });

    const currentValue =
      typeof value === "string"
        ? value
        : internalValue;

    const strength =
      calculatePasswordStrength(currentValue);

    const describedBy = [
      ariaDescribedBy,
      error ? errorId : undefined,
      !error && helperText
        ? helperId
        : undefined,
      showStrengthIndicator && currentValue
        ? strengthId
        : undefined,
    ]
      .filter(Boolean)
      .join(" ");

    function togglePasswordVisibility(): void {
      if (disabled) {
        return;
      }

      setIsPasswordVisible(
        (currentState) => !currentState,
      );
    }

    return (
      <div
        className={cn(
          "w-full",
          containerClassName,
        )}
      >
        {label ? (
          <label
            htmlFor={inputId}
            className={cn(
              [
                "mb-2 block",
                "text-[14px] font-semibold",
                "leading-5 text-slate-950",
              ],
              disabled &&
                "cursor-not-allowed opacity-60",
              labelClassName,
            )}
          >
            {label}

            {required ? (
              <>
                <span
                  aria-hidden="true"
                  className="ml-1 text-red-500"
                >
                  *
                </span>

                <span className="sr-only">
                  required
                </span>
              </>
            ) : null}
          </label>
        ) : null}

        <div
          className={cn(
            "relative",
            inputWrapperClassName,
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              [
                "pointer-events-none absolute",
                "left-4 top-1/2 z-10",
                "flex size-5",
                "-translate-y-1/2",
                "items-center justify-center",
                "text-violet-600",
              ],
              error && "text-red-500",
              disabled && "text-slate-400",
            )}
          >
            {leftIcon ?? (
              <LockKeyhole
                className="size-5"
                strokeWidth={1.9}
              />
            )}
          </span>

          <input
            {...inputProps}
            ref={ref}
            id={inputId}
            name={name}
            type={
              isPasswordVisible
                ? "text"
                : "password"
            }
            value={value}
            defaultValue={defaultValue}
            disabled={disabled}
            required={required}
            autoComplete={autoComplete}
            placeholder={placeholder}
            aria-invalid={
              error ? true : undefined
            }
            aria-describedby={
              describedBy || undefined
            }
            onChange={(event) => {
              if (value === undefined) {
                setInternalValue(
                  event.target.value,
                );
              }

              onChange?.(event);
            }}
            className={cn(
              [
                "h-14 w-full",
                "rounded-[14px] border",
                "bg-white",
                "pl-12 pr-14",
                "text-[14px] font-medium",
                "text-slate-950",
                "outline-none",
                "transition duration-200",
                "placeholder:font-normal",
                "placeholder:text-slate-400",
                "focus:ring-2",
                "disabled:cursor-not-allowed",
                "disabled:bg-slate-100",
                "disabled:text-slate-500",
                "disabled:opacity-80",
              ],
              error
                ? [
                    "border-red-500",
                    "focus:border-red-500",
                    "focus:ring-red-500/15",
                  ]
                : [
                    "border-slate-300",
                    "hover:border-slate-400",
                    "focus:border-violet-500",
                    "focus:ring-violet-500/15",
                  ],
              inputClassName,
            )}
          />

          <button
            type="button"
            disabled={disabled}
            aria-label={
              isPasswordVisible
                ? "Hide password"
                : "Show password"
            }
            aria-pressed={isPasswordVisible}
            onClick={togglePasswordVisibility}
            className={cn(
              [
                "absolute right-1.5 top-1/2",
                "flex size-11",
                "-translate-y-1/2",
                "items-center justify-center",
                "rounded-full",
                "text-slate-500",
                "transition-colors duration-200",
                "hover:bg-slate-100",
                "hover:text-violet-700",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-violet-500/30",
                "disabled:cursor-not-allowed",
                "disabled:text-slate-300",
                "disabled:hover:bg-transparent",
              ],
            )}
          >
            {isPasswordVisible ? (
              <EyeOff
                aria-hidden="true"
                className="size-5"
                strokeWidth={1.9}
              />
            ) : (
              <Eye
                aria-hidden="true"
                className="size-5"
                strokeWidth={1.9}
              />
            )}
          </button>
        </div>

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="mt-1.5 text-[12px] font-medium leading-5 text-red-600"
          >
            {error}
          </p>
        ) : helperText ? (
          <p
            id={helperId}
            className="mt-1.5 text-[11px] leading-5 text-slate-500"
          >
            {helperText}
          </p>
        ) : null}

        {showStrengthIndicator &&
        currentValue ? (
          <div
            id={strengthId}
            className="mt-2.5"
          >
            <div
              aria-hidden="true"
              className="grid grid-cols-4 gap-1.5"
            >
              {Array.from({
                length: 4,
              }).map((_, index) => (
                <span
                  key={index}
                  className={cn(
                    [
                      "h-1.5 rounded-full",
                      "transition-colors",
                    ],
                    index < strength.score
                      ? strength.score === 1
                        ? "bg-red-500"
                        : strength.score === 2
                          ? "bg-amber-500"
                          : strength.score === 3
                            ? "bg-blue-500"
                            : "bg-emerald-500"
                      : "bg-slate-200",
                  )}
                />
              ))}
            </div>

            <div className="mt-1.5 flex items-center justify-between gap-3">
              <p className="text-[10px] leading-4 text-slate-500">
                Password strength
              </p>

              <p
                className={cn(
                  "text-[10px] font-semibold leading-4",
                  strength.score === 1 &&
                    "text-red-600",
                  strength.score === 2 &&
                    "text-amber-600",
                  strength.score === 3 &&
                    "text-blue-600",
                  strength.score === 4 &&
                    "text-emerald-600",
                )}
              >
                {strength.label}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    );
  },
);

PasswordInput.displayName = "PasswordInput";

export { PasswordInput };

export default PasswordInput;