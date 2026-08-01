"use client";

import {
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  X,
} from "lucide-react";
import {
  forwardRef,
  useId,
  useMemo,
  useState,
  type InputHTMLAttributes,
} from "react";

import { cn } from "@/lib/utils";

type PasswordRequirement = {
  id: string;
  label: string;
  isValid: boolean;
};

type PasswordStrength = {
  score: number;
  label: string;
  percentage: number;
};

type PasswordFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> & {
  label?: string;
  error?: string;
  hint?: string;
  showStrength?: boolean;
  showRequirements?: boolean;
  containerClassName?: string;
};

function getPasswordRequirements(
  password: string,
): PasswordRequirement[] {
  return [
    {
      id: "length",
      label: "At least 8 characters",
      isValid: password.length >= 8,
    },
    {
      id: "uppercase",
      label: "One uppercase letter",
      isValid: /[A-Z]/.test(password),
    },
    {
      id: "lowercase",
      label: "One lowercase letter",
      isValid: /[a-z]/.test(password),
    },
    {
      id: "number",
      label: "One number",
      isValid: /\d/.test(password),
    },
    {
      id: "special",
      label: "One special character",
      isValid: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

function getPasswordStrength(
  password: string,
  requirements: PasswordRequirement[],
): PasswordStrength {
  if (!password) {
    return {
      score: 0,
      label: "",
      percentage: 0,
    };
  }

  const validRequirements = requirements.filter(
    (requirement) => requirement.isValid,
  ).length;

  let score = validRequirements;

  if (password.length >= 12) {
    score += 1;
  }

  if (score <= 2) {
    return {
      score: 1,
      label: "Weak",
      percentage: 25,
    };
  }

  if (score <= 4) {
    return {
      score: 2,
      label: "Fair",
      percentage: 50,
    };
  }

  if (score === 5) {
    return {
      score: 3,
      label: "Good",
      percentage: 75,
    };
  }

  return {
    score: 4,
    label: "Strong",
    percentage: 100,
  };
}

function getStrengthBarClass(score: number): string {
  switch (score) {
    case 1:
      return "bg-red-500";
    case 2:
      return "bg-amber-500";
    case 3:
      return "bg-blue-500";
    case 4:
      return "bg-emerald-500";
    default:
      return "bg-slate-200";
  }
}

function getStrengthTextClass(score: number): string {
  switch (score) {
    case 1:
      return "text-red-600";
    case 2:
      return "text-amber-600";
    case 3:
      return "text-blue-600";
    case 4:
      return "text-emerald-600";
    default:
      return "text-slate-500";
  }
}

export const PasswordField = forwardRef<
  HTMLInputElement,
  PasswordFieldProps
>(function PasswordField(
  {
    id,
    name = "password",
    label = "Password",
    placeholder = "Create a secure password",
    value,
    defaultValue,
    error,
    hint,
    required = false,
    disabled = false,
    autoComplete = "new-password",
    showStrength = false,
    showRequirements = false,
    className,
    containerClassName,
    onChange,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? `${generatedId}-password`;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const strengthId = `${inputId}-strength`;

  const [isVisible, setIsVisible] = useState(false);
  const [internalValue, setInternalValue] = useState(
    typeof defaultValue === "string" ? defaultValue : "",
  );

  const currentPassword =
    typeof value === "string" ? value : internalValue;

  const requirements = useMemo(
    () => getPasswordRequirements(currentPassword),
    [currentPassword],
  );

  const strength = useMemo(
    () => getPasswordStrength(currentPassword, requirements),
    [currentPassword, requirements],
  );

  const describedBy = [
    error ? errorId : null,
    !error && hint ? hintId : null,
    showStrength && currentPassword ? strengthId : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cn("w-full", containerClassName)}>
      <label
        htmlFor={inputId}
        className="mb-2 block text-[13px] font-semibold text-slate-800"
      >
        {label}

        {required ? (
          <span
            aria-hidden="true"
            className="ml-1 text-red-500"
          >
            *
          </span>
        ) : null}
      </label>

      <div
        className={cn(
          [
            "relative flex h-12 w-full items-center",
            "overflow-hidden rounded-[14px] border bg-white",
            "shadow-[0_2px_8px_rgba(15,23,42,0.04)]",
            "transition-colors duration-200",
            "focus-within:ring-2",
          ],
          error
            ? [
                "border-red-500",
                "focus-within:border-red-500",
                "focus-within:ring-red-500/15",
              ]
            : [
                "border-slate-300",
                "hover:border-slate-400",
                "focus-within:border-blue-500",
                "focus-within:ring-blue-500/15",
              ],
          disabled &&
            "cursor-not-allowed bg-slate-100 opacity-70",
        )}
      >
        <LockKeyhole
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 size-[18px] text-slate-400"
          strokeWidth={1.9}
        />

        <input
          {...props}
          ref={ref}
          id={inputId}
          name={name}
          type={isVisible ? "text" : "password"}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          onChange={(event) => {
            if (value === undefined) {
              setInternalValue(event.target.value);
            }

            onChange?.(event);
          }}
          className={cn(
            [
              "h-full w-full min-w-0",
              "bg-transparent py-0 pl-10 pr-12",
              "text-[14px] font-medium text-slate-950",
              "outline-none",
              "placeholder:font-normal placeholder:text-slate-400",
              "disabled:cursor-not-allowed",
            ],
            className,
          )}
        />

        <button
          type="button"
          disabled={disabled}
          aria-label={
            isVisible ? "Hide password" : "Show password"
          }
          aria-pressed={isVisible}
          onClick={() => {
            setIsVisible((currentValue) => !currentValue);
          }}
          className={[
            "absolute right-2 flex size-8 items-center justify-center",
            "rounded-full text-slate-400",
            "transition-colors duration-150",
            "hover:bg-slate-100 hover:text-slate-700",
            "focus-visible:outline-none",
            "focus-visible:ring-2 focus-visible:ring-blue-500",
            "disabled:cursor-not-allowed",
          ].join(" ")}
        >
          {isVisible ? (
            <EyeOff
              aria-hidden="true"
              className="size-[18px]"
              strokeWidth={1.9}
            />
          ) : (
            <Eye
              aria-hidden="true"
              className="size-[18px]"
              strokeWidth={1.9}
            />
          )}
        </button>
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-[12px] leading-5 text-red-600"
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={hintId}
          className="mt-1.5 text-[12px] leading-5 text-slate-500"
        >
          {hint}
        </p>
      ) : null}

      {showStrength && currentPassword ? (
        <div
          id={strengthId}
          className="mt-2.5"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-3">
            <div
              aria-hidden="true"
              className="grid flex-1 grid-cols-4 gap-1.5"
            >
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={cn(
                    "h-1 rounded-full transition-colors duration-200",
                    level <= strength.score
                      ? getStrengthBarClass(strength.score)
                      : "bg-slate-200",
                  )}
                />
              ))}
            </div>

            <span
              className={cn(
                "shrink-0 text-[11px] font-semibold",
                getStrengthTextClass(strength.score),
              )}
            >
              {strength.label}
            </span>
          </div>

          <span className="sr-only">
            Password strength: {strength.label}.{" "}
            {strength.percentage}%.
          </span>
        </div>
      ) : null}

      {showRequirements ? (
        <div className="mt-3 grid grid-cols-1 gap-1.5 min-[380px]:grid-cols-2">
          {requirements.map((requirement) => (
            <div
              key={requirement.id}
              className="flex min-w-0 items-center gap-1.5"
            >
              <span
                aria-hidden="true"
                className={cn(
                  [
                    "flex size-4 shrink-0 items-center justify-center",
                    "rounded-full",
                  ],
                  requirement.isValid
                    ? "bg-emerald-100 text-emerald-600"
                    : "bg-slate-100 text-slate-400",
                )}
              >
                {requirement.isValid ? (
                  <Check
                    className="size-2.5"
                    strokeWidth={3}
                  />
                ) : (
                  <X
                    className="size-2.5"
                    strokeWidth={2.5}
                  />
                )}
              </span>

              <span
                className={cn(
                  "truncate text-[11px] leading-4",
                  requirement.isValid
                    ? "text-emerald-700"
                    : "text-slate-500",
                )}
              >
                {requirement.label}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
});

PasswordField.displayName = "PasswordField";