"use client";

import {
  AlertCircle,
  ArrowRight,
  Building2,
  LoaderCircle,
  Mail,
  MapPin,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type InputHTMLAttributes,
} from "react";
import {
  Controller,
  useForm,
  type FieldError,
  type FieldPath,
} from "react-hook-form";

import { CountrySelector } from "@/components/auth/country-selector";
import { PasswordField } from "@/components/auth/password-field";
import { PhoneInput } from "@/components/auth/phone-input";
import { SecureBanner } from "@/components/auth/secure-banner";
import { TermsCheckbox } from "@/components/auth/terms-checkbox";
import {
  getCountryByCode,
  SUPPORTED_COUNTRIES,
} from "@/lib/auth/countries";
import { registrationSchema } from "@/lib/auth/registration-schema";
import { cn } from "@/lib/utils";
import type { CountryCode } from "@/types/country";

type RegistrationFormValues = {
  firstName: string;
  lastName: string;
  countryCode: CountryCode;
  phone: string;
  email: string;
  city: string;
  address: string;
  postalCode: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
};

type RegistrationFormProps = {
  defaultCountryCode?: CountryCode;
  redirectTo?: string;
  className?: string;
};

type RegistrationApiError = {
  message?: string;
  fieldErrors?: Partial<
    Record<keyof RegistrationFormValues, string | string[]>
  >;
};

type CountryDetectionResponse = {
  success?: boolean;
  detected?: boolean;
  countryCode?: string | null;
};

type TextFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> & {
  label: string;
  error?: string;
  icon?: LucideIcon;
  containerClassName?: string;
};

type UpdateCountryOptions = {
  shouldDirty?: boolean;
  shouldTouch?: boolean;
  shouldValidate?: boolean;
  saveToStorage?: boolean;
};

const COUNTRY_STORAGE_KEY = "novera-registration-country";
const DEFAULT_REDIRECT_PATH = "/verify-email";

function normalizeCountryCode(
  value: string | null | undefined,
): CountryCode | null {
  if (!value) {
    return null;
  }

  const normalizedValue = value.trim().toUpperCase();

  const isSupported = SUPPORTED_COUNTRIES.some(
    (country) => country.code === normalizedValue,
  );

  if (!isSupported) {
    return null;
  }

  return normalizedValue as CountryCode;
}

function getFallbackCountryCode(): CountryCode {
  const preferredCountry = SUPPORTED_COUNTRIES.find(
    (country) => country.code === "DE",
  );

  const fallbackCountry =
    preferredCountry ?? SUPPORTED_COUNTRIES[0];

  if (!fallbackCountry) {
    throw new Error(
      "At least one supported country must be configured.",
    );
  }

  return fallbackCountry.code;
}

function getFieldErrorMessage(
  error: FieldError | undefined,
): string | undefined {
  return typeof error?.message === "string"
    ? error.message
    : undefined;
}

function createVerificationPath(
  redirectTo: string,
  email: string,
): string {
  const safeRedirectPath = redirectTo.startsWith("/")
    ? redirectTo
    : DEFAULT_REDIRECT_PATH;

  const separator = safeRedirectPath.includes("?")
    ? "&"
    : "?";

  const searchParams = new URLSearchParams({
    email,
  });

  return `${safeRedirectPath}${separator}${searchParams.toString()}`;
}

function TextField({
  id,
  name,
  label,
  error,
  icon: Icon,
  required,
  disabled,
  className,
  containerClassName,
  ...inputProps
}: TextFieldProps) {
  const inputId = id ?? name;
  const errorId = inputId
    ? `${inputId}-error`
    : undefined;

  return (
    <div className={cn("w-full min-w-0", containerClassName)}>
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-[13px] font-semibold leading-5 text-slate-800"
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
              This field is required.
            </span>
          </>
        ) : null}
      </label>

      <div
        className={cn(
          [
            "relative flex h-12 w-full min-w-0 items-center",
            "overflow-hidden rounded-[14px] border bg-white",
            "shadow-[0_2px_8px_rgba(15,23,42,0.04)]",
            "transition-[border-color,box-shadow,background-color]",
            "duration-200 focus-within:ring-2",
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
                "focus-within:border-blue-600",
                "focus-within:ring-blue-600/15",
              ],
          disabled &&
            "cursor-not-allowed bg-slate-100 opacity-70",
        )}
      >
        {Icon ? (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 size-[18px] shrink-0 text-slate-400"
            strokeWidth={1.9}
          />
        ) : null}

        <input
          {...inputProps}
          id={inputId}
          name={name}
          required={required}
          disabled={disabled}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={
            error && errorId ? errorId : undefined
          }
          className={cn(
            [
              "h-full w-full min-w-0 appearance-none",
              "border-0 bg-transparent py-0 pr-3",
              "text-[14px] font-medium text-slate-950",
              "outline-none",
              "placeholder:font-normal",
              "placeholder:text-slate-400",
              "disabled:cursor-not-allowed",
            ],
            Icon ? "pl-10" : "pl-3.5",
            className,
          )}
        />
      </div>

      {error && errorId ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-[12px] leading-4 text-red-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function RegistrationForm({
  defaultCountryCode,
  redirectTo = DEFAULT_REDIRECT_PATH,
  className,
}: RegistrationFormProps) {
  const router = useRouter();

  const initialCountryCode = useMemo(
    () =>
      normalizeCountryCode(defaultCountryCode) ??
      getFallbackCountryCode(),
    [defaultCountryCode],
  );

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    watch,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<RegistrationFormValues>({
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      firstName: "",
      lastName: "",
      countryCode: initialCountryCode,
      phone: "",
      email: "",
      city: "",
      address: "",
      postalCode: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const [formError, setFormError] = useState<string | null>(
    null,
  );
  const [isDetectingCountry, setIsDetectingCountry] =
    useState(false);
  const [isRedirecting, setIsRedirecting] =
    useState(false);

  const selectedCountryCode = watch("countryCode");

  const selectedCountry = useMemo(
    () => getCountryByCode(selectedCountryCode),
    [selectedCountryCode],
  );

  const isFormLocked = isSubmitting || isRedirecting;

  const updateCountry = useCallback(
    (
      countryCode: string,
      options: UpdateCountryOptions = {},
    ): void => {
      const normalizedCountryCode =
        normalizeCountryCode(countryCode);

      if (!normalizedCountryCode) {
        return;
      }

      setValue("countryCode", normalizedCountryCode, {
        shouldDirty: options.shouldDirty ?? true,
        shouldTouch: options.shouldTouch ?? true,
        shouldValidate: options.shouldValidate ?? true,
      });

      clearErrors("countryCode");

      if (
        options.saveToStorage !== false &&
        typeof window !== "undefined"
      ) {
        try {
          window.localStorage.setItem(
            COUNTRY_STORAGE_KEY,
            normalizedCountryCode,
          );
        } catch {
          // Registration continues when local storage is unavailable.
        }
      }
    },
    [clearErrors, setValue],
  );

  const detectCountry = useCallback(async (): Promise<void> => {
    if (defaultCountryCode) {
      return;
    }

    let storedCountryCode: CountryCode | null = null;

    if (typeof window !== "undefined") {
      try {
        storedCountryCode = normalizeCountryCode(
          window.localStorage.getItem(
            COUNTRY_STORAGE_KEY,
          ),
        );
      } catch {
        storedCountryCode = null;
      }
    }

    if (storedCountryCode) {
      updateCountry(storedCountryCode, {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: false,
        saveToStorage: false,
      });

      return;
    }

    setIsDetectingCountry(true);

    try {
      const response = await fetch(
        "/api/location/detect",
        {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        },
      );

      if (!response.ok) {
        return;
      }

      const data =
        (await response.json()) as CountryDetectionResponse;

      if (
        data.success !== true ||
        data.detected !== true ||
        !data.countryCode
      ) {
        return;
      }

      const detectedCountryCode =
        normalizeCountryCode(data.countryCode);

      if (!detectedCountryCode) {
        return;
      }

      updateCountry(detectedCountryCode, {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: true,
        saveToStorage: true,
      });
    } catch {
      // Automatic detection is optional.
    } finally {
      setIsDetectingCountry(false);
    }
  }, [defaultCountryCode, updateCountry]);

  useEffect(() => {
    void detectCountry();
  }, [detectCountry]);

  const applyServerFieldErrors = useCallback(
    (
      fieldErrors:
        | RegistrationApiError["fieldErrors"]
        | undefined,
    ): boolean => {
      if (!fieldErrors) {
        return false;
      }

      let hasAppliedError = false;

      for (const [fieldName, fieldError] of Object.entries(
        fieldErrors,
      )) {
        if (!fieldError) {
          continue;
        }

        const message = Array.isArray(fieldError)
          ? fieldError[0]
          : fieldError;

        if (
          typeof message !== "string" ||
          message.trim().length === 0
        ) {
          continue;
        }

        setError(
          fieldName as FieldPath<RegistrationFormValues>,
          {
            type: "server",
            message,
          },
        );

        hasAppliedError = true;
      }

      return hasAppliedError;
    },
    [setError],
  );

  async function submitRegistration(
    values: RegistrationFormValues,
  ): Promise<void> {
    setFormError(null);
    clearErrors();

    const validationResult =
      registrationSchema.safeParse(values);

    if (!validationResult.success) {
      for (const issue of validationResult.error.issues) {
        const fieldName = issue.path[0];

        if (
          typeof fieldName !== "string" ||
          !(fieldName in values)
        ) {
          continue;
        }

        setError(
          fieldName as FieldPath<RegistrationFormValues>,
          {
            type: "validation",
            message: issue.message,
          },
        );
      }

      setFormError(
        "Please correct the highlighted fields before continuing.",
      );

      return;
    }

    const payload = validationResult.data;

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const responseData = (await response
        .json()
        .catch(() => null)) as RegistrationApiError | null;

      if (!response.ok) {
        const hasFieldErrors = applyServerFieldErrors(
          responseData?.fieldErrors,
        );

        setFormError(
          responseData?.message ??
            (hasFieldErrors
              ? "Please review the highlighted information and try again."
              : "We could not create your account. Please try again."),
        );

        return;
      }

      setIsRedirecting(true);

      router.push(
        createVerificationPath(
          redirectTo,
          values.email.trim().toLowerCase(),
        ),
      );

      router.refresh();
    } catch {
      setFormError(
        "A network error occurred. Check your connection and try again.",
      );
    }
  }

  return (
    <div className={cn("w-full min-w-0", className)}>
      <SecureBanner className="mb-4" />

      <form
        noValidate
        onSubmit={handleSubmit(submitRegistration)}
        className="w-full min-w-0"
      >
        {formError ? (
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
              {formError}
            </p>
          </div>
        ) : null}

        <fieldset
          disabled={isFormLocked}
          aria-busy={isFormLocked}
          className="m-0 min-w-0 border-0 p-0"
        >
          <legend className="sr-only">
            Novera Bank account registration
          </legend>

          <div className="grid min-w-0 grid-cols-2 gap-3">
            <TextField
              {...register("firstName")}
              label="First name"
              placeholder="First name"
              autoComplete="given-name"
              enterKeyHint="next"
              autoCapitalize="words"
              icon={UserRound}
              error={getFieldErrorMessage(
                errors.firstName,
              )}
              required
            />

            <TextField
              {...register("lastName")}
              label="Last name"
              placeholder="Last name"
              autoComplete="family-name"
              enterKeyHint="next"
              autoCapitalize="words"
              icon={UserRound}
              error={getFieldErrorMessage(
                errors.lastName,
              )}
              required
            />
          </div>

          <div className="mt-3">
            <Controller
              name="countryCode"
              control={control}
              render={({ field }) => (
                <CountrySelector
                  value={field.value}
                  onChange={(countryCode) => {
                    updateCountry(countryCode);
                  }}
                  label="Country"
                  placeholder="Select your country"
                  error={getFieldErrorMessage(
                    errors.countryCode,
                  )}
                  disabled={
                    isFormLocked ||
                    isDetectingCountry
                  }
                  required
                />
              )}
            />

            {isDetectingCountry ? (
              <p
                aria-live="polite"
                className="mt-1.5 flex items-center gap-1.5 text-[11px] leading-4 text-slate-500"
              >
                <LoaderCircle
                  aria-hidden="true"
                  className="size-3.5 shrink-0 animate-spin"
                  strokeWidth={2}
                />

                <span>Detecting your country…</span>
              </p>
            ) : selectedCountry ? (
              <p className="sr-only">
                Selected country: {selectedCountry.name}.
              </p>
            ) : null}
          </div>

          <div className="mt-3">
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <PhoneInput
                  value={field.value}
                  onChange={(phoneNumber) => {
                    field.onChange(phoneNumber);
                    clearErrors("phone");
                  }}
                  countryCode={selectedCountryCode}
                  onCountryChange={(countryCode) => {
                    updateCountry(countryCode);
                  }}
                  label="Phone number"
                  placeholder="Enter your phone number"
                  error={getFieldErrorMessage(
                    errors.phone,
                  )}
                  disabled={isFormLocked}
                  required
                />
              )}
            />
          </div>

          <div className="mt-3">
            <TextField
              {...register("email")}
              label="Email address"
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
              inputMode="email"
              enterKeyHint="next"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              icon={Mail}
              error={getFieldErrorMessage(
                errors.email,
              )}
              required
            />
          </div>

          <div className="mt-3 grid min-w-0 grid-cols-[minmax(0,1fr)_112px] gap-3">
            <TextField
              {...register("city")}
              label="City"
              placeholder="Your city"
              autoComplete="address-level2"
              enterKeyHint="next"
              autoCapitalize="words"
              icon={Building2}
              error={getFieldErrorMessage(
                errors.city,
              )}
              required
            />

            <TextField
              {...register("postalCode")}
              label="Postal code"
              placeholder="Code"
              autoComplete="postal-code"
              inputMode="text"
              enterKeyHint="next"
              autoCapitalize="characters"
              error={getFieldErrorMessage(
                errors.postalCode,
              )}
              required
            />
          </div>

          <div className="mt-3">
            <TextField
              {...register("address")}
              label="Residential address"
              placeholder="Street name and number"
              autoComplete="street-address"
              enterKeyHint="next"
              autoCapitalize="words"
              icon={MapPin}
              error={getFieldErrorMessage(
                errors.address,
              )}
              required
            />
          </div>

          <div className="mt-3">
            <PasswordField
              {...register("password")}
              label="Password"
              placeholder="Create a secure password"
              autoComplete="new-password"
              error={getFieldErrorMessage(
                errors.password,
              )}
              showStrength
              showRequirements
              disabled={isFormLocked}
              required
            />
          </div>

          <div className="mt-3">
            <PasswordField
              {...register("confirmPassword")}
              label="Confirm password"
              placeholder="Enter your password again"
              autoComplete="new-password"
              error={getFieldErrorMessage(
                errors.confirmPassword,
              )}
              disabled={isFormLocked}
              required
            />
          </div>

          <div className="mt-4">
            <TermsCheckbox
              {...register("acceptTerms")}
              termsHref="/terms"
              privacyHref="/privacy-policy"
              error={getFieldErrorMessage(
                errors.acceptTerms,
              )}
              disabled={isFormLocked}
              required
            />
          </div>

          <button
            type="submit"
            disabled={isFormLocked}
            className={cn(
              [
                "mt-5 flex h-12 w-full items-center",
                "justify-center gap-2 rounded-[14px]",
                "bg-[#0B57D0] px-5",
                "text-[14px] font-semibold text-white",
                "shadow-[0_10px_24px_rgba(11,87,208,0.24)]",
                "transition-[transform,background-color,opacity,box-shadow]",
                "duration-200",
                "hover:bg-[#0949B3]",
                "active:scale-[0.99]",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-blue-600",
                "focus-visible:ring-offset-2",
                "disabled:cursor-not-allowed",
                "disabled:opacity-65",
                "disabled:hover:bg-[#0B57D0]",
                "disabled:active:scale-100",
              ],
            )}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-[18px] shrink-0 animate-spin"
                  strokeWidth={2.2}
                />

                <span>Creating your account…</span>
              </>
            ) : isRedirecting ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-[18px] shrink-0 animate-spin"
                  strokeWidth={2.2}
                />

                <span>Redirecting…</span>
              </>
            ) : (
              <>
                <span>Create my account</span>

                <ArrowRight
                  aria-hidden="true"
                  className="size-[18px] shrink-0"
                  strokeWidth={2.2}
                />
              </>
            )}
          </button>
        </fieldset>

        <p className="mt-4 text-center text-[13px] leading-5 text-slate-600">
          Already have a Novera account?{" "}
          <Link
            href="/login"
            className={[
              "font-semibold text-blue-700",
              "transition-colors hover:text-blue-800",
              "focus-visible:rounded-sm",
              "focus-visible:outline-none",
              "focus-visible:ring-2",
              "focus-visible:ring-blue-600/30",
            ].join(" ")}
          >
            Sign in
          </Link>
        </p>

        <p className="mt-2 text-center text-[10px] leading-4 text-slate-400">
          By continuing, you confirm that the information
          provided is accurate and belongs to you.
        </p>
      </form>
    </div>
  );
}