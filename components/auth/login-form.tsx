"use client";

import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Mail,
} from "lucide-react";
import Link from "next/link";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";
import {
  useState,
  type FormEvent,
} from "react";
import {
  useForm,
  type FieldErrors,
} from "react-hook-form";
import { z } from "zod";

import PasswordInput from "@/components/auth/password-input";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address.")
    .max(
      254,
      "Email address must not exceed 254 characters.",
    )
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(1, "Password is required.")
    .max(
      128,
      "Password must not exceed 128 characters.",
    ),

  rememberMe: z.boolean(),
});

export type LoginFormValues = z.input<
  typeof loginSchema
>;

type LoginFieldName = keyof LoginFormValues;

type LoginApiFieldErrors = Partial<
  Record<
    LoginFieldName,
    string | string[] | undefined
  >
>;

type LoginApiResponse = {
  success?: boolean;
  message?: string;
  redirectTo?: string;
  requiresEmailVerification?: boolean;
  email?: string;
  code?: string;
  fieldErrors?: LoginApiFieldErrors;
};

export type LoginFormProps = {
  /**
   * Route API utilisée pour la connexion.
   */
  endpoint?: string;

  /**
   * Redirection par défaut après une connexion réussie.
   */
  defaultRedirectTo?: string;

  /**
   * Route de vérification de l’adresse email.
   */
  verificationHref?: string;

  /**
   * Route de récupération du mot de passe.
   */
  forgotPasswordHref?: string;

  /**
   * Route d’inscription.
   */
  registerHref?: string;

  /**
   * Affiche ou masque le bloc de création de compte.
   */
  showRegisterLink?: boolean;

  /**
   * Affiche ou masque l’option Remember Me.
   */
  showRememberMe?: boolean;

  /**
   * Affiche ou masque le lien Forgot Password.
   */
  showForgotPassword?: boolean;

  /**
   * Texte du bouton principal.
   */
  submitLabel?: string;

  /**
   * Valeur initiale de l’adresse email.
   */
  defaultEmail?: string;

  /**
   * Valeur initiale de Remember Me.
   */
  defaultRememberMe?: boolean;

  /**
   * Callback exécuté après une connexion réussie.
   */
  onSuccess?: (
    response: LoginApiResponse,
  ) => void | Promise<void>;

  /**
   * Callback exécuté lorsqu’une erreur API se produit.
   */
  onError?: (
    message: string,
    response?: LoginApiResponse | null,
  ) => void;

  className?: string;
  formClassName?: string;
  submitButtonClassName?: string;
};

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function getFirstErrorMessage(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) {
    return value.find(
      (message) =>
        typeof message === "string" &&
        message.trim().length > 0,
    );
  }

  if (
    typeof value === "string" &&
    value.trim().length > 0
  ) {
    return value;
  }

  return undefined;
}

function isSafeInternalPath(
  value: string | null | undefined,
): value is string {
  if (!value) {
    return false;
  }

  if (!value.startsWith("/")) {
    return false;
  }

  if (value.startsWith("//")) {
    return false;
  }

  if (
    value.includes("\r") ||
    value.includes("\n") ||
    value.includes("\\")
  ) {
    return false;
  }

  return true;
}

function buildVerificationUrl(
  verificationHref: string,
  email: string,
): string {
  const separator = verificationHref.includes("?")
    ? "&"
    : "?";

  return `${verificationHref}${separator}email=${encodeURIComponent(
    email,
  )}`;
}

async function readJsonResponse(
  response: Response,
): Promise<LoginApiResponse | null> {
  const contentType =
    response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  try {
    return (await response.json()) as LoginApiResponse;
  } catch {
    return null;
  }
}

function getGeneralErrorMessage(
  response: LoginApiResponse | null,
  status: number,
): string {
  if (response?.message?.trim()) {
    return response.message;
  }

  if (status === 400) {
    return "The submitted login information is invalid.";
  }

  if (status === 401) {
    return "Incorrect email address or password.";
  }

  if (status === 403) {
    return "Access to this account is currently restricted.";
  }

  if (status === 409) {
    return "This account requires an additional verification step.";
  }

  if (status === 423) {
    return "This account is temporarily locked. Please try again later.";
  }

  if (status === 429) {
    return "Too many login attempts. Please wait before trying again.";
  }

  if (status >= 500) {
    return "The banking service is temporarily unavailable. Please try again shortly.";
  }

  return "We could not sign you in. Please check your details and try again.";
}

export function LoginForm({
  endpoint = "/api/auth/login",
  defaultRedirectTo = "/dashboard",
  verificationHref = "/verify-email",
  forgotPasswordHref = "/forgot-password",
  registerHref = "/register",
  showRegisterLink = true,
  showRememberMe = true,
  showForgotPassword = true,
  submitLabel = "Log In",
  defaultEmail = "",
  defaultRememberMe = false,
  onSuccess,
  onError,
  className,
  formClassName,
  submitButtonClassName,
}: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [generalError, setGeneralError] =
    useState<string | null>(null);

  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    getValues,
    formState: {
      errors,
      isSubmitting,
      isSubmitSuccessful,
    },
  } = useForm<LoginFormValues>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      email: normalizeEmail(defaultEmail),
      password: "",
      rememberMe: defaultRememberMe,
    },
  });

  function clearFormMessages(): void {
    if (generalError) {
      setGeneralError(null);
    }

    if (successMessage) {
      setSuccessMessage(null);
    }
  }

  function applySchemaErrors(
    issues: z.ZodIssue[],
  ): void {
    const assignedFields =
      new Set<LoginFieldName>();

    for (const issue of issues) {
      const fieldName = issue.path[0];

      if (
        fieldName !== "email" &&
        fieldName !== "password" &&
        fieldName !== "rememberMe"
      ) {
        continue;
      }

      if (assignedFields.has(fieldName)) {
        continue;
      }

      setError(fieldName, {
        type: "validation",
        message: issue.message,
      });

      assignedFields.add(fieldName);
    }
  }

  function applyApiFieldErrors(
    fieldErrors:
      | LoginApiFieldErrors
      | undefined,
  ): boolean {
    if (!fieldErrors) {
      return false;
    }

    let hasFieldError = false;

    const emailError = getFirstErrorMessage(
      fieldErrors.email,
    );

    const passwordError = getFirstErrorMessage(
      fieldErrors.password,
    );

    const rememberMeError = getFirstErrorMessage(
      fieldErrors.rememberMe,
    );

    if (emailError) {
      setError("email", {
        type: "server",
        message: emailError,
      });

      hasFieldError = true;
    }

    if (passwordError) {
      setError("password", {
        type: "server",
        message: passwordError,
      });

      hasFieldError = true;
    }

    if (rememberMeError) {
      setError("rememberMe", {
        type: "server",
        message: rememberMeError,
      });

      hasFieldError = true;
    }

    return hasFieldError;
  }

  async function submitLogin(
    formValues: LoginFormValues,
  ): Promise<void> {
    clearFormMessages();
    clearErrors();

    const validationResult =
      loginSchema.safeParse(formValues);

    if (!validationResult.success) {
      applySchemaErrors(
        validationResult.error.issues,
      );

      setGeneralError(
        "Please correct the highlighted fields before continuing.",
      );

      return;
    }

    const validatedValues =
      validationResult.data;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: validatedValues.email,
          password: validatedValues.password,
          rememberMe:
            validatedValues.rememberMe,
        }),
      });

      const responseData =
        await readJsonResponse(response);

      if (
        !response.ok ||
        responseData?.success !== true
      ) {
        applyApiFieldErrors(
          responseData?.fieldErrors,
        );

        if (
          responseData
            ?.requiresEmailVerification
        ) {
          const verificationEmail =
            normalizeEmail(
              responseData.email ??
                validatedValues.email,
            );

          router.push(
            buildVerificationUrl(
              verificationHref,
              verificationEmail,
            ),
          );

          return;
        }

        const message =
          getGeneralErrorMessage(
            responseData,
            response.status,
          );

        setGeneralError(message);
        onError?.(message, responseData);

        return;
      }

      const message =
        responseData.message ??
        "Login successful. Redirecting securely…";

      setGeneralError(null);
      setSuccessMessage(message);

      await onSuccess?.(responseData);

      const requestedRedirect =
        searchParams.get("redirect") ??
        searchParams.get("callbackUrl");

      const redirectDestination =
        isSafeInternalPath(
          responseData.redirectTo,
        )
          ? responseData.redirectTo
          : isSafeInternalPath(
                requestedRedirect,
              )
            ? requestedRedirect
            : defaultRedirectTo;

      router.replace(redirectDestination);
      router.refresh();
    } catch {
      const message =
        "A network error occurred. Check your internet connection and try again.";

      setGeneralError(message);
      onError?.(message, null);
    }
  }

  function handleInvalidForm(
    formErrors: FieldErrors<LoginFormValues>,
  ): void {
    setSuccessMessage(null);

    if (
      formErrors.email ||
      formErrors.password ||
      formErrors.rememberMe
    ) {
      setGeneralError(
        "Please correct the highlighted fields before continuing.",
      );
    }
  }

  function handleNativeSubmit(
    event: FormEvent<HTMLFormElement>,
  ): void {
    clearFormMessages();

    void handleSubmit(
      submitLogin,
      handleInvalidForm,
    )(event);
  }

  const emailRegistration = register("email", {
    onChange: () => {
      clearFormMessages();
      clearErrors("email");
    },
  });

  const passwordRegistration = register(
    "password",
    {
      onChange: () => {
        clearFormMessages();
        clearErrors("password");
      },
    },
  );

  const rememberMeRegistration = register(
    "rememberMe",
    {
      onChange: () => {
        clearFormMessages();
        clearErrors("rememberMe");
      },
    },
  );

  return (
    <section
      aria-label="Novera Bank login form"
      className={cn("w-full", className)}
    >
      <form
        noValidate
        method="post"
        action={endpoint}
        onSubmit={handleNativeSubmit}
        className={cn(
          "w-full",
          formClassName,
        )}
      >
        {generalError ? (
          <div
            role="alert"
            aria-live="assertive"
            className={[
              "mb-5 flex items-start gap-2.5",
              "rounded-[14px]",
              "border border-red-200",
              "bg-red-50 px-3.5 py-3",
              "text-red-700",
            ].join(" ")}
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-[18px] shrink-0"
              strokeWidth={2}
            />

            <p className="text-[12px] font-medium leading-5">
              {generalError}
            </p>
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            aria-live="polite"
            className={[
              "mb-5 flex items-start gap-2.5",
              "rounded-[14px]",
              "border border-emerald-200",
              "bg-emerald-50 px-3.5 py-3",
              "text-emerald-800",
            ].join(" ")}
          >
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 size-[18px] shrink-0"
              strokeWidth={2}
            />

            <p className="text-[12px] font-medium leading-5">
              {successMessage}
            </p>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-[14px] font-semibold leading-5 text-slate-950"
          >
            Email Address
          </label>

          <div className="relative">
            <Mail
              aria-hidden="true"
              className={cn(
                [
                  "pointer-events-none absolute",
                  "left-4 top-1/2 z-10",
                  "size-5 -translate-y-1/2",
                ],
                errors.email
                  ? "text-red-500"
                  : "text-violet-600",
              )}
              strokeWidth={1.9}
            />

            <input
              {...emailRegistration}
              id="login-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              disabled={isSubmitting}
              placeholder="Enter your email address"
              aria-invalid={
                errors.email ? true : undefined
              }
              aria-describedby={
                errors.email
                  ? "login-email-error"
                  : undefined
              }
              className={cn(
                [
                  "h-14 w-full",
                  "rounded-[14px] border",
                  "bg-white pl-12 pr-4",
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
                ],
                errors.email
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
              )}
            />
          </div>

          {errors.email?.message ? (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-[12px] font-medium leading-5 text-red-600"
            >
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="mt-5">
          <PasswordInput
            {...passwordRegistration}
            id="login-password"
            label="Password"
            placeholder="Enter your password"
            autoComplete="current-password"
            disabled={isSubmitting}
            error={errors.password?.message}
          />
        </div>

        <div
          className={cn(
            [
              "mt-4 flex min-h-11",
              "items-center gap-4",
            ],
            showRememberMe &&
              showForgotPassword
              ? "justify-between"
              : showForgotPassword
                ? "justify-end"
                : "justify-start",
          )}
        >
          {showRememberMe ? (
            <div>
              <label
                htmlFor="login-remember-me"
                className={cn(
                  [
                    "flex min-h-11",
                    "cursor-pointer items-center",
                    "gap-2.5",
                  ],
                  isSubmitting &&
                    "cursor-not-allowed opacity-60",
                )}
              >
                <input
                  {...rememberMeRegistration}
                  id="login-remember-me"
                  type="checkbox"
                  disabled={isSubmitting}
                  aria-invalid={
                    errors.rememberMe
                      ? true
                      : undefined
                  }
                  aria-describedby={
                    errors.rememberMe
                      ? "login-remember-error"
                      : undefined
                  }
                  className={[
                    "size-5 shrink-0",
                    "rounded border-slate-300",
                    "accent-violet-600",
                    "focus-visible:outline-none",
                    "focus-visible:ring-2",
                    "focus-visible:ring-violet-500/30",
                    "disabled:cursor-not-allowed",
                  ].join(" ")}
                />

                <span className="text-[13px] font-medium text-slate-800">
                  Remember Me
                </span>
              </label>

              {errors.rememberMe?.message ? (
                <p
                  id="login-remember-error"
                  role="alert"
                  className="mt-1 text-[11px] leading-4 text-red-600"
                >
                  {errors.rememberMe.message}
                </p>
              ) : null}
            </div>
          ) : null}

          {showForgotPassword ? (
            <Link
              href={{
                pathname: forgotPasswordHref,
                query: getValues("email")
                  ? {
                      email: normalizeEmail(
                        getValues("email"),
                      ),
                    }
                  : undefined,
              }}
              className={[
                "inline-flex min-h-11",
                "shrink-0 items-center",
                "text-[13px] font-semibold",
                "text-violet-600",
                "transition-colors",
                "hover:text-violet-800",
                "focus-visible:rounded-md",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-violet-500/30",
              ].join(" ")}
            >
              Forgot Password?
            </Link>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={
            isSubmitting ||
            Boolean(successMessage) ||
            isSubmitSuccessful
          }
          className={cn(
            [
              "mt-4 flex h-14 w-full",
              "items-center justify-center",
              "gap-2 rounded-[14px]",
              "bg-gradient-to-r",
              "from-blue-600",
              "via-indigo-600",
              "to-fuchsia-600",
              "px-5",
              "text-[17px] font-semibold",
              "text-white",
              "shadow-[0_14px_28px_rgba(80,42,230,0.25)]",
              "transition duration-200",
              "hover:brightness-105",
              "active:scale-[0.99]",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-violet-500",
              "focus-visible:ring-offset-2",
              "disabled:cursor-not-allowed",
              "disabled:opacity-55",
              "disabled:active:scale-100",
            ],
            submitButtonClassName,
          )}
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                aria-hidden="true"
                className="size-5 animate-spin"
                strokeWidth={2.2}
              />

              <span>Signing in securely…</span>
            </>
          ) : successMessage ? (
            <>
              <CheckCircle2
                aria-hidden="true"
                className="size-5"
                strokeWidth={2.2}
              />

              <span>Login successful</span>
            </>
          ) : (
            <span>{submitLabel}</span>
          )}
        </button>

        {showRegisterLink ? (
          <div className="mt-6 flex min-h-14 items-center justify-between gap-4 rounded-[14px] border border-slate-200 bg-slate-50 px-4">
            <p className="text-[12px] font-medium text-slate-800 min-[380px]:text-[13px]">
              Don&apos;t have an account?
            </p>

            <Link
              href={registerHref}
              className={[
                "inline-flex min-h-11",
                "shrink-0 items-center",
                "text-[12px] font-semibold",
                "text-violet-600",
                "transition-colors",
                "hover:text-violet-800",
                "focus-visible:rounded-md",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-violet-500/30",
                "min-[380px]:text-[13px]",
              ].join(" ")}
            >
              Create Account
            </Link>
          </div>
        ) : null}
      </form>
    </section>
  );
}

export default LoginForm;
