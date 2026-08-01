"use client";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { cn } from "@/lib/utils";

type VerificationCodeFormProps = {
  email: string;
  verifyEndpoint?: string;
  resendEndpoint?: string;
  successRedirectTo?: string;
  resendDelaySeconds?: number;
  codeLength?: number;
  className?: string;
};

type VerificationApiResponse = {
  success?: boolean;
  message?: string;
  redirectTo?: string;
  fieldErrors?: {
    email?: string[] | string;
    code?: string[] | string;
  };
};

type ResendApiResponse = {
  success?: boolean;
  message?: string;
  retryAfterSeconds?: number;
  developmentVerificationCode?: string;
};

const DEFAULT_CODE_LENGTH = 6;
const DEFAULT_RESEND_DELAY_SECONDS = 60;
const DEFAULT_VERIFY_ENDPOINT = "/api/auth/verify-email";
const DEFAULT_RESEND_ENDPOINT =
  "/api/auth/resend-verification";
const DEFAULT_SUCCESS_REDIRECT = "/dashboard";

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function maskEmail(value: string): string {
  const normalizedEmail = normalizeEmail(value);
  const [localPart, domain] = normalizedEmail.split("@");

  if (!localPart || !domain) {
    return normalizedEmail;
  }

  if (localPart.length <= 2) {
    return `${localPart.charAt(0)}***@${domain}`;
  }

  const visibleStart = localPart.slice(0, 2);
  const visibleEnd =
    localPart.length >= 5 ? localPart.slice(-1) : "";

  return `${visibleStart}***${visibleEnd}@${domain}`;
}

function sanitizeCode(
  value: string,
  maximumLength: number,
): string {
  return value.replace(/\D/g, "").slice(0, maximumLength);
}

function getResponseErrorMessage(
  response: VerificationApiResponse | null,
  fallbackMessage: string,
): string {
  const codeError = response?.fieldErrors?.code;
  const emailError = response?.fieldErrors?.email;

  if (Array.isArray(codeError) && codeError[0]) {
    return codeError[0];
  }

  if (typeof codeError === "string" && codeError) {
    return codeError;
  }

  if (Array.isArray(emailError) && emailError[0]) {
    return emailError[0];
  }

  if (typeof emailError === "string" && emailError) {
    return emailError;
  }

  return response?.message ?? fallbackMessage;
}

function formatCountdown(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes}:${remainingSeconds
    .toString()
    .padStart(2, "0")}`;
}

export function VerificationCodeForm({
  email,
  verifyEndpoint = DEFAULT_VERIFY_ENDPOINT,
  resendEndpoint = DEFAULT_RESEND_ENDPOINT,
  successRedirectTo = DEFAULT_SUCCESS_REDIRECT,
  resendDelaySeconds = DEFAULT_RESEND_DELAY_SECONDS,
  codeLength = DEFAULT_CODE_LENGTH,
  className,
}: VerificationCodeFormProps) {
  const router = useRouter();

  const normalizedEmail = useMemo(
    () => normalizeEmail(email),
    [email],
  );

  const safeCodeLength = Math.max(
    4,
    Math.min(codeLength, 8),
  );

  const safeResendDelay = Math.max(
    15,
    Math.min(resendDelaySeconds, 300),
  );

  const [digits, setDigits] = useState<string[]>(
    () => Array.from({ length: safeCodeLength }, () => ""),
  );
  const [countdown, setCountdown] =
    useState(safeResendDelay);
  const [errorMessage, setErrorMessage] = useState<
    string | null
  >(null);
  const [successMessage, setSuccessMessage] = useState<
    string | null
  >(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>(
    [],
  );

  const verificationCode = digits.join("");
  const isCodeComplete =
    verificationCode.length === safeCodeLength;
  const isBusy =
    isVerifying || isResending || isVerified;
  const canResend =
    countdown === 0 && !isResending && !isVerified;

  useEffect(() => {
    if (countdown <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setCountdown((currentValue) =>
        Math.max(currentValue - 1, 0),
      );
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [countdown]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const clearMessages = useCallback(() => {
    setErrorMessage(null);
    setSuccessMessage(null);
  }, []);

  const focusInput = useCallback(
    (index: number) => {
      const safeIndex = Math.max(
        0,
        Math.min(index, safeCodeLength - 1),
      );

      inputRefs.current[safeIndex]?.focus();
      inputRefs.current[safeIndex]?.select();
    },
    [safeCodeLength],
  );

  const updateDigit = useCallback(
    (index: number, value: string) => {
      const sanitizedValue = sanitizeCode(value, 1);

      setDigits((currentDigits) => {
        const nextDigits = [...currentDigits];
        nextDigits[index] = sanitizedValue;

        return nextDigits;
      });

      clearMessages();

      if (
        sanitizedValue &&
        index < safeCodeLength - 1
      ) {
        focusInput(index + 1);
      }
    },
    [
      clearMessages,
      focusInput,
      safeCodeLength,
    ],
  );

  function handleDigitChange(
    index: number,
    event: ChangeEvent<HTMLInputElement>,
  ): void {
    const rawValue = event.target.value;
    const sanitizedValue = sanitizeCode(
      rawValue,
      safeCodeLength,
    );

    if (sanitizedValue.length > 1) {
      const nextDigits = Array.from(
        { length: safeCodeLength },
        (_, digitIndex) =>
          sanitizedValue[digitIndex] ?? "",
      );

      setDigits(nextDigits);
      clearMessages();

      const nextFocusIndex = Math.min(
        sanitizedValue.length,
        safeCodeLength - 1,
      );

      focusInput(nextFocusIndex);

      return;
    }

    updateDigit(index, sanitizedValue);
  }

  function handleDigitKeyDown(
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ): void {
    if (
      event.key === "Backspace" &&
      !digits[index] &&
      index > 0
    ) {
      event.preventDefault();

      setDigits((currentDigits) => {
        const nextDigits = [...currentDigits];
        nextDigits[index - 1] = "";

        return nextDigits;
      });

      focusInput(index - 1);

      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusInput(index - 1);

      return;
    }

    if (
      event.key === "ArrowRight" &&
      index < safeCodeLength - 1
    ) {
      event.preventDefault();
      focusInput(index + 1);

      return;
    }

    if (
      event.key === "Delete" &&
      digits[index]
    ) {
      event.preventDefault();

      setDigits((currentDigits) => {
        const nextDigits = [...currentDigits];
        nextDigits[index] = "";

        return nextDigits;
      });
    }
  }

  function handlePaste(
    event: ClipboardEvent<HTMLDivElement>,
  ): void {
    event.preventDefault();

    const pastedValue = sanitizeCode(
      event.clipboardData.getData("text"),
      safeCodeLength,
    );

    if (!pastedValue) {
      return;
    }

    const nextDigits = Array.from(
      { length: safeCodeLength },
      (_, index) => pastedValue[index] ?? "",
    );

    setDigits(nextDigits);
    clearMessages();

    const nextFocusIndex = Math.min(
      pastedValue.length,
      safeCodeLength - 1,
    );

    focusInput(nextFocusIndex);
  }

  async function handleVerify(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (isBusy) {
      return;
    }

    clearMessages();

    if (!normalizedEmail) {
      setErrorMessage(
        "Your email address is missing. Please return to the registration page.",
      );

      return;
    }

    if (!isCodeComplete) {
      setErrorMessage(
        `Enter the complete ${safeCodeLength}-digit verification code.`,
      );

      const firstEmptyIndex = digits.findIndex(
        (digit) => !digit,
      );

      focusInput(
        firstEmptyIndex >= 0 ? firstEmptyIndex : 0,
      );

      return;
    }

    setIsVerifying(true);

    try {
      const response = await fetch(verifyEndpoint, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
          code: verificationCode,
        }),
      });

      const responseData = (await response
        .json()
        .catch(() => null)) as VerificationApiResponse | null;

      if (!response.ok || responseData?.success !== true) {
        setErrorMessage(
          getResponseErrorMessage(
            responseData,
            "The verification code is invalid or has expired.",
          ),
        );

        setDigits(
          Array.from(
            { length: safeCodeLength },
            () => "",
          ),
        );

        window.setTimeout(() => {
          focusInput(0);
        }, 0);

        return;
      }

      setIsVerified(true);
      setSuccessMessage(
        responseData.message ??
          "Your email address has been verified successfully.",
      );

      const redirectPath =
        responseData.redirectTo?.startsWith("/")
          ? responseData.redirectTo
          : successRedirectTo;

      window.setTimeout(() => {
        router.replace(redirectPath);
        router.refresh();
      }, 900);
    } catch {
      setErrorMessage(
        "A network error occurred. Check your connection and try again.",
      );
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResend(): Promise<void> {
    if (!canResend || !normalizedEmail) {
      return;
    }

    clearMessages();
    setIsResending(true);

    try {
      const response = await fetch(resendEndpoint, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
        }),
      });

      const responseData = (await response
        .json()
        .catch(() => null)) as ResendApiResponse | null;

      if (!response.ok || responseData?.success !== true) {
        const retryAfter =
          responseData?.retryAfterSeconds;

        if (
          typeof retryAfter === "number" &&
          retryAfter > 0
        ) {
          setCountdown(
            Math.ceil(retryAfter),
          );
        }

        setErrorMessage(
          responseData?.message ??
            "We could not send a new verification code. Please try again.",
        );

        return;
      }

      const nextCountdown =
        typeof responseData.retryAfterSeconds ===
          "number" &&
        responseData.retryAfterSeconds > 0
          ? Math.ceil(
              responseData.retryAfterSeconds,
            )
          : safeResendDelay;

      setCountdown(nextCountdown);
      setDigits(
        Array.from(
          { length: safeCodeLength },
          () => "",
        ),
      );

      setSuccessMessage(
        responseData.message ??
          "A new verification code has been sent to your email address.",
      );

      window.setTimeout(() => {
        focusInput(0);
      }, 0);
    } catch {
      setErrorMessage(
        "A network error occurred while sending the code. Please try again.",
      );
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div
      className={cn(
        "w-full min-w-0",
        className,
      )}
    >
      <div className="mb-5 flex justify-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-[#0B57D0]">
          <MailCheck
            aria-hidden="true"
            className="size-7"
            strokeWidth={1.9}
          />
        </div>
      </div>

      <div className="text-center">
        <h1 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-slate-950">
          Verify your email
        </h1>

        <p className="mx-auto mt-2 max-w-[340px] text-[13px] leading-5 text-slate-600">
          We sent a {safeCodeLength}-digit verification code
          to{" "}
          <span className="font-semibold text-slate-800">
            {maskEmail(normalizedEmail)}
          </span>
          .
        </p>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-[14px] border border-blue-100 bg-blue-50 px-3.5 py-3">
        <ShieldCheck
          aria-hidden="true"
          className="mt-0.5 size-[18px] shrink-0 text-[#0B57D0]"
          strokeWidth={2}
        />

        <p className="text-[12px] leading-5 text-blue-900">
          For your security, this code can only be used once
          and expires shortly after it is sent.
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleVerify}
        className="mt-5"
      >
        {errorMessage ? (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-4 flex items-start gap-2.5 rounded-[14px] border border-red-200 bg-red-50 px-3.5 py-3 text-red-700"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-[18px] shrink-0"
              strokeWidth={2}
            />

            <p className="min-w-0 text-[12px] font-medium leading-5">
              {errorMessage}
            </p>
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 flex items-start gap-2.5 rounded-[14px] border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-emerald-800"
          >
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 size-[18px] shrink-0"
              strokeWidth={2}
            />

            <p className="min-w-0 text-[12px] font-medium leading-5">
              {successMessage}
            </p>
          </div>
        ) : null}

        <fieldset
          disabled={isBusy}
          className="m-0 min-w-0 border-0 p-0"
        >
          <legend className="sr-only">
            Email verification code
          </legend>

          <label
            htmlFor="verification-code-0"
            className="mb-2 block text-center text-[13px] font-semibold text-slate-800"
          >
            Enter verification code
          </label>

          <div
            onPaste={handlePaste}
            className="grid grid-cols-6 gap-2"
          >
            {digits.map((digit, index) => {
              const inputId = `verification-code-${index}`;

              return (
                <input
                  key={inputId}
                  ref={(element) => {
                    inputRefs.current[index] =
                      element;
                  }}
                  id={inputId}
                  type="text"
                  inputMode="numeric"
                  autoComplete={
                    index === 0
                      ? "one-time-code"
                      : "off"
                  }
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  disabled={isBusy}
                  aria-label={`Verification code digit ${
                    index + 1
                  } of ${safeCodeLength}`}
                  aria-invalid={
                    errorMessage ? "true" : "false"
                  }
                  onChange={(event) => {
                    handleDigitChange(index, event);
                  }}
                  onKeyDown={(event) => {
                    handleDigitKeyDown(index, event);
                  }}
                  className={cn(
                    [
                      "h-13 min-w-0 rounded-[12px] border",
                      "bg-white text-center text-[20px]",
                      "font-bold text-slate-950",
                      "caret-[#0B57D0] outline-none",
                      "transition-[border-color,box-shadow,background-color]",
                      "duration-150",
                      "focus:border-[#0B57D0]",
                      "focus:ring-2",
                      "focus:ring-blue-600/15",
                      "disabled:cursor-not-allowed",
                      "disabled:bg-slate-100",
                      "disabled:opacity-70",
                    ],
                    errorMessage
                      ? "border-red-400"
                      : digit
                        ? "border-[#0B57D0]"
                        : "border-slate-300",
                  )}
                />
              );
            })}
          </div>

          <button
            type="submit"
            disabled={!isCodeComplete || isBusy}
            className={[
              "mt-5 flex h-12 w-full items-center",
              "justify-center gap-2 rounded-[14px]",
              "bg-[#0B57D0] px-5",
              "text-[14px] font-semibold text-white",
              "shadow-[0_10px_24px_rgba(11,87,208,0.22)]",
              "transition-[transform,background-color,opacity]",
              "duration-200",
              "hover:bg-[#0949B3]",
              "active:scale-[0.99]",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-blue-600",
              "focus-visible:ring-offset-2",
              "disabled:cursor-not-allowed",
              "disabled:opacity-55",
              "disabled:hover:bg-[#0B57D0]",
              "disabled:active:scale-100",
            ].join(" ")}
          >
            {isVerifying ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-[18px] animate-spin"
                  strokeWidth={2.2}
                />

                <span>Verifying your email…</span>
              </>
            ) : isVerified ? (
              <>
                <CheckCircle2
                  aria-hidden="true"
                  className="size-[18px]"
                  strokeWidth={2.2}
                />

                <span>Email verified</span>
              </>
            ) : (
              <>
                <span>Verify email</span>

                <ArrowRight
                  aria-hidden="true"
                  className="size-[18px]"
                  strokeWidth={2.2}
                />
              </>
            )}
          </button>
        </fieldset>
      </form>

      <div className="mt-5 border-t border-slate-200 pt-4 text-center">
        <p className="text-[12px] leading-5 text-slate-600">
          Didn&apos;t receive the email?
        </p>

        <button
          type="button"
          disabled={!canResend}
          onClick={() => {
            void handleResend();
          }}
          className={[
            "mt-1 inline-flex min-h-9 items-center",
            "justify-center gap-1.5 rounded-lg px-3",
            "text-[13px] font-semibold",
            "text-[#0B57D0]",
            "transition-colors",
            "hover:bg-blue-50",
            "focus-visible:outline-none",
            "focus-visible:ring-2",
            "focus-visible:ring-blue-600/25",
            "disabled:cursor-not-allowed",
            "disabled:text-slate-400",
            "disabled:hover:bg-transparent",
          ].join(" ")}
        >
          {isResending ? (
            <>
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
                strokeWidth={2}
              />

              <span>Sending a new code…</span>
            </>
          ) : canResend ? (
            <>
              <RefreshCw
                aria-hidden="true"
                className="size-4"
                strokeWidth={2}
              />

              <span>Resend verification code</span>
            </>
          ) : (
            <span>
              Resend code in{" "}
              {formatCountdown(countdown)}
            </span>
          )}
        </button>

        <p className="mt-2 text-[11px] leading-4 text-slate-400">
          Check your spam or junk folder if the message does
          not appear in your inbox.
        </p>
      </div>
    </div>
  );
}