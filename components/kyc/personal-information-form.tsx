"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  UserRound,
} from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import {
  useForm,
  type FieldError,
  type SubmitHandler,
} from "react-hook-form";
import { z } from "zod";

import { SUPPORTED_COUNTRIES } from "@/lib/auth/countries";
import { cn } from "@/lib/utils";

/* =========================================================
 * CONSTANTS
 * ======================================================= */

/**
 * The KYC country list is derived directly from the registration
 * country source. Registration and identity verification therefore
 * always expose exactly the same supported countries.
 */
export const KYC_COUNTRIES = SUPPORTED_COUNTRIES.map(
  (country) => ({
    code: country.code,
    name: country.name,
    flag: country.flag,
  }),
);

const NATIONALITY_NAMES: Readonly<
  Record<string, string>
> = {
  AE: "Emirati",
  AL: "Albanian",
  AR: "Argentine",
  AT: "Austrian",
  AU: "Australian",
  BA: "Bosnian",
  BE: "Belgian",
  BG: "Bulgarian",
  BO: "Bolivian",
  BR: "Brazilian",
  CA: "Canadian",
  CH: "Swiss",
  CL: "Chilean",
  CN: "Chinese",
  CO: "Colombian",
  CR: "Costa Rican",
  CY: "Cypriot",
  CZ: "Czech",
  DE: "German",
  DK: "Danish",
  EC: "Ecuadorian",
  EE: "Estonian",
  ES: "Spanish",
  FI: "Finnish",
  FR: "French",
  GB: "British",
  GE: "Georgian",
  GR: "Greek",
  HK: "Hong Konger",
  HR: "Croatian",
  HU: "Hungarian",
  ID: "Indonesian",
  IE: "Irish",
  IL: "Israeli",
  IN: "Indian",
  IS: "Icelandic",
  IT: "Italian",
  JP: "Japanese",
  KR: "South Korean",
  LI: "Liechtensteiner",
  LT: "Lithuanian",
  LU: "Luxembourgish",
  LV: "Latvian",
  MD: "Moldovan",
  ME: "Montenegrin",
  MK: "Macedonian",
  MT: "Maltese",
  MX: "Mexican",
  MY: "Malaysian",
  NL: "Dutch",
  NO: "Norwegian",
  NZ: "New Zealander",
  PA: "Panamanian",
  PE: "Peruvian",
  PH: "Filipino",
  PL: "Polish",
  PR: "Puerto Rican",
  PT: "Portuguese",
  PY: "Paraguayan",
  QA: "Qatari",
  RO: "Romanian",
  RS: "Serbian",
  SA: "Saudi",
  SE: "Swedish",
  SG: "Singaporean",
  SI: "Slovenian",
  SK: "Slovak",
  TH: "Thai",
  TR: "Turkish",
  TW: "Taiwanese",
  UA: "Ukrainian",
  US: "American",
  UY: "Uruguayan",
  VN: "Vietnamese",
  XK: "Kosovar",
};

export const KYC_NATIONALITIES = SUPPORTED_COUNTRIES.map(
  (country) => ({
    code: country.code,
    name:
      NATIONALITY_NAMES[country.code] ??
      country.name,
    flag: country.flag,
  }),
);

const KYC_COUNTRY_CODES = new Set(
  KYC_COUNTRIES.map(
    (country) => country.code,
  ),
);

function isSupportedKycCountryCode(
  value: string,
): boolean {
  return KYC_COUNTRY_CODES.has(
    value.trim().toUpperCase(),
  );
}

/* =========================================================
 * VALIDATION
 * ======================================================= */

const namePattern = /^[\p{L}\p{M}'’ -]+$/u;
const cityPattern = /^[\p{L}\p{M}.'’ -]+$/u;
const postalCodePattern = /^[A-Za-z0-9][A-Za-z0-9 -]{1,14}$/;

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function parseDate(value: string): Date | null {
  if (!value) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

function getMaximumBirthDate(
  minimumAge: number,
): string {
  const today = new Date();

  const maximumDate = new Date(
    Date.UTC(
      today.getUTCFullYear() - minimumAge,
      today.getUTCMonth(),
      today.getUTCDate(),
    ),
  );

  return maximumDate
    .toISOString()
    .slice(0, 10);
}

function getMinimumBirthDate(): string {
  const today = new Date();

  const minimumDate = new Date(
    Date.UTC(
      today.getUTCFullYear() - 120,
      today.getUTCMonth(),
      today.getUTCDate(),
    ),
  );

  return minimumDate
    .toISOString()
    .slice(0, 10);
}

function isAtLeastAge(
  birthDateValue: string,
  minimumAge: number,
): boolean {
  const birthDate = parseDate(
    birthDateValue,
  );

  if (!birthDate) {
    return false;
  }

  const today = new Date();

  const threshold = new Date(
    Date.UTC(
      today.getUTCFullYear() - minimumAge,
      today.getUTCMonth(),
      today.getUTCDate(),
    ),
  );

  return birthDate <= threshold;
}

function createPersonalInformationSchema(
  minimumAge: number,
) {
  return z
    .object({
      firstName: z
        .string()
        .trim()
        .min(
          2,
          "First name must contain at least 2 characters.",
        )
        .max(
          60,
          "First name must not exceed 60 characters.",
        )
        .regex(
          namePattern,
          "Enter a valid first name.",
        )
        .transform(normalizeText),

      middleName: z
        .string()
        .trim()
        .max(
          60,
          "Middle name must not exceed 60 characters.",
        )
        .refine(
          (value) =>
            value.length === 0 ||
            namePattern.test(value),
          "Enter a valid middle name.",
        )
        .transform(normalizeText),

      lastName: z
        .string()
        .trim()
        .min(
          2,
          "Last name must contain at least 2 characters.",
        )
        .max(
          60,
          "Last name must not exceed 60 characters.",
        )
        .regex(
          namePattern,
          "Enter a valid last name.",
        )
        .transform(normalizeText),

      dateOfBirth: z
        .string()
        .min(
          1,
          "Date of birth is required.",
        )
        .refine(
          (value) => parseDate(value) !== null,
          "Enter a valid date of birth.",
        )
        .refine(
          (value) =>
            isAtLeastAge(
              value,
              minimumAge,
            ),
          `You must be at least ${minimumAge} years old.`,
        ),

      nationality: z
        .string()
        .trim()
        .toUpperCase()
        .length(
          2,
          "Select your nationality.",
        )
        .refine(
          isSupportedKycCountryCode,
          "Select a nationality supported by Novera Bank.",
        ),

      countryOfResidence: z
        .string()
        .trim()
        .toUpperCase()
        .length(
          2,
          "Select your country of residence.",
        )
        .refine(
          isSupportedKycCountryCode,
          "Select a country supported by Novera Bank.",
        ),

      city: z
        .string()
        .trim()
        .min(
          2,
          "City must contain at least 2 characters.",
        )
        .max(
          80,
          "City must not exceed 80 characters.",
        )
        .regex(
          cityPattern,
          "Enter a valid city.",
        )
        .transform(normalizeText),

      postalCode: z
        .string()
        .trim()
        .min(
          2,
          "Postal code is required.",
        )
        .max(
          15,
          "Postal code must not exceed 15 characters.",
        )
        .regex(
          postalCodePattern,
          "Enter a valid postal code.",
        )
        .transform((value) =>
          value.toUpperCase(),
        ),

      address: z
        .string()
        .trim()
        .min(
          5,
          "Residential address must contain at least 5 characters.",
        )
        .max(
          160,
          "Residential address must not exceed 160 characters.",
        )
        .transform(normalizeText),

      confirmation: z
        .boolean()
        .refine(
          (value) => value,
          "You must confirm that the information is accurate.",
        ),
    });
}

export type PersonalInformationFormValues = z.input<
  ReturnType<
    typeof createPersonalInformationSchema
  >
>;

export type PersonalInformationPayload =
  Omit<
    z.output<
      ReturnType<
        typeof createPersonalInformationSchema
      >
    >,
    "confirmation"
  >;

/* =========================================================
 * PROPS
 * ======================================================= */

export type PersonalInformationFormProps = {
  initialValues?: Partial<PersonalInformationFormValues>;

  /**
   * API endpoint receiving the personal information.
   */
  submitEndpoint?: string;

  /**
   * Optional custom submission handler.
   *
   * When provided, the automatic API request is skipped.
   */
  onSubmit?: (
    values: PersonalInformationPayload,
  ) =>
    | void
    | Promise<void>;

  /**
   * Called after successful submission.
   *
   * This can be used by the page to redirect to:
   * /kyc/documents
   */
  onSuccess?: (
    values: PersonalInformationPayload,
  ) =>
    | void
    | Promise<void>;

  minimumAge?: number;
  submitLabel?: string;
  submittingLabel?: string;
  showSubmitButton?: boolean;
  disabled?: boolean;
  className?: string;
};

/* =========================================================
 * API HELPERS
 * ======================================================= */

type KycApiErrorResponse = {
  error?: string;
  message?: string;
  fieldErrors?: Partial<
    Record<
      keyof PersonalInformationFormValues,
      string | string[]
    >
  >;
};

async function safelyReadJson(
  response: Response,
): Promise<KycApiErrorResponse | null> {
  const contentType =
    response.headers.get("content-type") ??
    "";

  if (
    !contentType.includes(
      "application/json",
    )
  ) {
    return null;
  }

  try {
    return (await response.json()) as KycApiErrorResponse;
  } catch {
    return null;
  }
}

/* =========================================================
 * FIELD COMPONENTS
 * ======================================================= */

type FieldWrapperProps = {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: FieldError;
  children: React.ReactNode;
};

function FieldWrapper({
  id,
  label,
  required = false,
  hint,
  error,
  children,
}: FieldWrapperProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-2 block text-[12px] font-bold text-slate-800"
      >
        {label}

        {required ? (
          <span
            aria-hidden="true"
            className="ml-1 text-red-500"
          >
            *
          </span>
        ) : (
          <span className="ml-1 font-medium text-slate-400">
            (optional)
          </span>
        )}
      </label>

      {children}

      {error?.message ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-[10px] font-medium leading-4 text-red-600"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
            strokeWidth={2}
          />

          <span>
            {error.message}
          </span>
        </p>
      ) : hint ? (
        <p
          id={hintId}
          className="mt-1.5 text-[10px] leading-4 text-slate-500"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type TextInputProps = {
  id: string;
  error?: FieldError;
  icon?: React.ComponentType<{
    className?: string;
    "aria-hidden"?: boolean;
    strokeWidth?: number;
  }>;
} & React.InputHTMLAttributes<HTMLInputElement>;

function TextInput({
  id,
  error,
  icon: Icon,
  className,
  ...props
}: TextInputProps) {
  return (
    <div className="relative">
      {Icon ? (
        <Icon
          aria-hidden={true}
          className={cn(
            [
              "pointer-events-none",
              "absolute left-3.5 top-1/2",
              "size-[17px]",
              "-translate-y-1/2",
            ],
            error
              ? "text-red-400"
              : "text-slate-400",
          )}
          strokeWidth={1.9}
        />
      ) : null}

      <input
        id={id}
        aria-invalid={
          error ? true : undefined
        }
        aria-describedby={
          error
            ? `${id}-error`
            : `${id}-hint`
        }
        className={cn(
          [
            "min-h-12 w-full",
            "rounded-[14px]",
            "border bg-white",
            "pr-3.5",
            "text-[13px] font-medium",
            "text-slate-950",
            "outline-none",
            "transition duration-200",
            "placeholder:text-slate-400",
            "hover:border-slate-300",
            "focus:border-violet-500",
            "focus:ring-4",
            "focus:ring-violet-100",
            "disabled:cursor-not-allowed",
            "disabled:bg-slate-100",
            "disabled:text-slate-500",
          ],
          Icon
            ? "pl-11"
            : "pl-3.5",
          error
            ? [
                "border-red-300",
                "focus:border-red-500",
                "focus:ring-red-100",
              ]
            : "border-slate-200",
          className,
        )}
        {...props}
      />
    </div>
  );
}

type SelectInputProps = {
  id: string;
  error?: FieldError;
  children: React.ReactNode;
} & React.SelectHTMLAttributes<HTMLSelectElement>;

function SelectInput({
  id,
  error,
  children,
  className,
  ...props
}: SelectInputProps) {
  return (
    <div className="relative">
      <select
        id={id}
        aria-invalid={
          error ? true : undefined
        }
        aria-describedby={
          error
            ? `${id}-error`
            : `${id}-hint`
        }
        className={cn(
          [
            "min-h-12 w-full",
            "appearance-none",
            "rounded-[14px]",
            "border bg-white",
            "px-3.5 pr-11",
            "text-[13px] font-medium",
            "text-slate-950",
            "outline-none",
            "transition duration-200",
            "hover:border-slate-300",
            "focus:border-violet-500",
            "focus:ring-4",
            "focus:ring-violet-100",
            "disabled:cursor-not-allowed",
            "disabled:bg-slate-100",
            "disabled:text-slate-500",
          ],
          error
            ? [
                "border-red-300",
                "focus:border-red-500",
                "focus:ring-red-100",
              ]
            : "border-slate-200",
          className,
        )}
        {...props}
      >
        {children}
      </select>

      <ChevronDown
        aria-hidden="true"
        className={[
          "pointer-events-none",
          "absolute right-3.5 top-1/2",
          "size-4 -translate-y-1/2",
          "text-slate-400",
        ].join(" ")}
        strokeWidth={2}
      />
    </div>
  );
}

/* =========================================================
 * SECTION HEADER
 * ======================================================= */

function FormSectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{
    className?: string;
    "aria-hidden"?: boolean;
    strokeWidth?: number;
  }>;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span
        className={[
          "flex size-10 shrink-0",
          "items-center justify-center",
          "rounded-[13px]",
          "bg-violet-50 text-violet-700",
        ].join(" ")}
      >
        <Icon
          aria-hidden={true}
          className="size-[18px]"
          strokeWidth={2}
        />
      </span>

      <div className="min-w-0">
        <h2 className="text-[15px] font-extrabold tracking-[-0.02em] text-slate-950">
          {title}
        </h2>

        <p className="mt-0.5 text-[10px] leading-4 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
 * MAIN COMPONENT
 * ======================================================= */

export function PersonalInformationForm({
  initialValues,
  submitEndpoint = "/api/kyc/personal-information",
  onSubmit,
  onSuccess,
  minimumAge = 18,
  submitLabel = "Save and continue",
  submittingLabel = "Saving information…",
  showSubmitButton = true,
  disabled = false,
  className,
}: PersonalInformationFormProps) {
  const formId = useId();

  const [serverError, setServerError] =
    useState<string | null>(null);

  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

  const schema = useMemo(
    () =>
      createPersonalInformationSchema(
        minimumAge,
      ),
    [minimumAge],
  );

  const maximumBirthDate = useMemo(
    () =>
      getMaximumBirthDate(
        minimumAge,
      ),
    [minimumAge],
  );

  const minimumBirthDate = useMemo(
    () => getMinimumBirthDate(),
    [],
  );

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: {
      errors,
      isDirty,
      isSubmitting,
      isSubmitSuccessful,
    },
  } = useForm<PersonalInformationFormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      firstName:
        initialValues?.firstName ?? "",
      middleName:
        initialValues?.middleName ?? "",
      lastName:
        initialValues?.lastName ?? "",
      dateOfBirth:
        initialValues?.dateOfBirth ?? "",
      nationality:
        initialValues?.nationality ?? "",
      countryOfResidence:
        initialValues?.countryOfResidence ??
        "",
      city:
        initialValues?.city ?? "",
      postalCode:
        initialValues?.postalCode ?? "",
      address:
        initialValues?.address ?? "",
      confirmation:
        initialValues?.confirmation ??
        false,
    },
  });

  useEffect(() => {
    reset({
      firstName:
        initialValues?.firstName ?? "",
      middleName:
        initialValues?.middleName ?? "",
      lastName:
        initialValues?.lastName ?? "",
      dateOfBirth:
        initialValues?.dateOfBirth ?? "",
      nationality:
        initialValues?.nationality ?? "",
      countryOfResidence:
        initialValues?.countryOfResidence ??
        "",
      city:
        initialValues?.city ?? "",
      postalCode:
        initialValues?.postalCode ?? "",
      address:
        initialValues?.address ?? "",
      confirmation:
        initialValues?.confirmation ??
        false,
    });
  }, [initialValues, reset]);

  const processSubmission: SubmitHandler<
    PersonalInformationFormValues
  > = async (rawValues) => {
    setServerError(null);
    setSuccessMessage(null);

    const parsedResult =
      schema.safeParse(rawValues);

    if (!parsedResult.success) {
      setServerError(
        "Please review the highlighted fields.",
      );
      return;
    }

    const {
      confirmation: _confirmation,
      ...payload
    } = parsedResult.data;

    try {
      if (onSubmit) {
        await onSubmit(payload);
      } else {
        const response = await fetch(
          submitEndpoint,
          {
            method: "POST",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
              Accept: "application/json",
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(payload),
          },
        );

        const responseData =
          await safelyReadJson(response);

        if (!response.ok) {
          if (
            responseData?.fieldErrors
          ) {
            for (const [
              field,
              message,
            ] of Object.entries(
              responseData.fieldErrors,
            )) {
              const fieldName =
                field as keyof PersonalInformationFormValues;

              const firstMessage =
                Array.isArray(message)
                  ? message[0]
                  : message;

              if (firstMessage) {
                setError(fieldName, {
                  type: "server",
                  message: firstMessage,
                });
              }
            }
          }

          throw new Error(
            responseData?.message ??
              responseData?.error ??
              "Unable to save your information.",
          );
        }
      }

      setSuccessMessage(
        "Your personal information has been saved securely.",
      );

      await onSuccess?.(payload);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Unable to save your information. Please try again.",
      );
    }
  };

  const fieldsDisabled =
    disabled || isSubmitting;

  return (
    <form
      id={formId}
      noValidate
      onSubmit={handleSubmit(
        processSubmission,
      )}
      className={cn(
        "space-y-6",
        className,
      )}
    >
      {/* ===================================================
       * PERSONAL DETAILS
       * ================================================= */}

      <section
        aria-labelledby={`${formId}-personal-heading`}
        className={[
          "rounded-[20px]",
          "border border-slate-200",
          "bg-white p-4",
          "shadow-[0_10px_30px_rgba(15,23,42,0.04)]",
          "sm:p-6",
        ].join(" ")}
      >
        <div
          id={`${formId}-personal-heading`}
        >
          <FormSectionHeader
            icon={UserRound}
            title="Personal details"
            description="Enter your legal information exactly as it appears on your identity document."
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FieldWrapper
            id={`${formId}-first-name`}
            label="First Name"
            required
            error={errors.firstName}
          >
            <TextInput
              id={`${formId}-first-name`}
              type="text"
              icon={UserRound}
              autoComplete="given-name"
              placeholder="Enter your first name"
              maxLength={60}
              disabled={fieldsDisabled}
              error={errors.firstName}
              {...register("firstName")}
            />
          </FieldWrapper>

          <FieldWrapper
            id={`${formId}-middle-name`}
            label="Middle Name"
            error={errors.middleName}
          >
            <TextInput
              id={`${formId}-middle-name`}
              type="text"
              icon={UserRound}
              autoComplete="additional-name"
              placeholder="Enter your middle name"
              maxLength={60}
              disabled={fieldsDisabled}
              error={errors.middleName}
              {...register("middleName")}
            />
          </FieldWrapper>

          <FieldWrapper
            id={`${formId}-last-name`}
            label="Last Name"
            required
            error={errors.lastName}
          >
            <TextInput
              id={`${formId}-last-name`}
              type="text"
              icon={UserRound}
              autoComplete="family-name"
              placeholder="Enter your last name"
              maxLength={60}
              disabled={fieldsDisabled}
              error={errors.lastName}
              {...register("lastName")}
            />
          </FieldWrapper>

          <FieldWrapper
            id={`${formId}-date-of-birth`}
            label="Date of Birth"
            required
            hint={`You must be at least ${minimumAge} years old.`}
            error={errors.dateOfBirth}
          >
            <TextInput
              id={`${formId}-date-of-birth`}
              type="date"
              icon={CalendarDays}
              autoComplete="bday"
              min={minimumBirthDate}
              max={maximumBirthDate}
              disabled={fieldsDisabled}
              error={errors.dateOfBirth}
              {...register("dateOfBirth")}
            />
          </FieldWrapper>

          <FieldWrapper
            id={`${formId}-nationality`}
            label="Nationality"
            required
            error={errors.nationality}
          >
            <SelectInput
              id={`${formId}-nationality`}
              autoComplete="country"
              disabled={fieldsDisabled}
              error={errors.nationality}
              {...register("nationality")}
            >
              <option value="">
                Select your nationality
              </option>

              {KYC_NATIONALITIES.map(
                (nationality) => (
                  <option
                    key={nationality.code}
                    value={nationality.code}
                  >
                    {nationality.flag} {nationality.name}
                  </option>
                ),
              )}
            </SelectInput>
          </FieldWrapper>

          <FieldWrapper
            id={`${formId}-country`}
            label="Country of Residence"
            required
            error={
              errors.countryOfResidence
            }
          >
            <SelectInput
              id={`${formId}-country`}
              autoComplete="country"
              disabled={fieldsDisabled}
              error={
                errors.countryOfResidence
              }
              {...register(
                "countryOfResidence",
              )}
            >
              <option value="">
                Select your country
              </option>

              {KYC_COUNTRIES.map(
                (country) => (
                  <option
                    key={country.code}
                    value={country.code}
                  >
                    {country.flag} {country.name}
                  </option>
                ),
              )}
            </SelectInput>
          </FieldWrapper>
        </div>
      </section>

      {/* ===================================================
       * RESIDENTIAL ADDRESS
       * ================================================= */}

      <section
        aria-labelledby={`${formId}-address-heading`}
        className={[
          "rounded-[20px]",
          "border border-slate-200",
          "bg-white p-4",
          "shadow-[0_10px_30px_rgba(15,23,42,0.04)]",
          "sm:p-6",
        ].join(" ")}
      >
        <div
          id={`${formId}-address-heading`}
        >
          <FormSectionHeader
            icon={MapPin}
            title="Residential address"
            description="Provide the address where you currently live."
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FieldWrapper
            id={`${formId}-city`}
            label="City"
            required
            error={errors.city}
          >
            <TextInput
              id={`${formId}-city`}
              type="text"
              icon={MapPin}
              autoComplete="address-level2"
              placeholder="Enter your city"
              maxLength={80}
              disabled={fieldsDisabled}
              error={errors.city}
              {...register("city")}
            />
          </FieldWrapper>

          <FieldWrapper
            id={`${formId}-postal-code`}
            label="Postal Code"
            required
            error={errors.postalCode}
          >
            <TextInput
              id={`${formId}-postal-code`}
              type="text"
              autoComplete="postal-code"
              placeholder="Enter your postal code"
              maxLength={15}
              disabled={fieldsDisabled}
              error={errors.postalCode}
              {...register("postalCode")}
            />
          </FieldWrapper>

          <div className="sm:col-span-2">
            <FieldWrapper
              id={`${formId}-address`}
              label="Residential Address"
              required
              hint="Include the street name, building number and apartment number when applicable."
              error={errors.address}
            >
              <TextInput
                id={`${formId}-address`}
                type="text"
                icon={MapPin}
                autoComplete="street-address"
                placeholder="Street name, building and apartment"
                maxLength={160}
                disabled={fieldsDisabled}
                error={errors.address}
                {...register("address")}
              />
            </FieldWrapper>
          </div>
        </div>
      </section>

      {/* ===================================================
       * CONFIRMATION
       * ================================================= */}

      <section
        className={cn(
          [
            "rounded-[18px]",
            "border p-4",
            "transition duration-200",
          ],
          errors.confirmation
            ? "border-red-200 bg-red-50"
            : "border-violet-100 bg-violet-50/70",
        )}
      >
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            disabled={fieldsDisabled}
            aria-invalid={
              errors.confirmation
                ? true
                : undefined
            }
            className={[
              "mt-0.5 size-4.5",
              "shrink-0 rounded",
              "border-slate-300",
              "text-violet-600",
              "accent-violet-600",
              "focus:ring-violet-500",
              "disabled:cursor-not-allowed",
            ].join(" ")}
            {...register("confirmation")}
          />

          <span className="min-w-0">
            <span className="block text-[11px] font-bold leading-5 text-slate-900">
              I confirm that this information is complete and accurate.
            </span>

            <span className="mt-0.5 block text-[9px] leading-4 text-slate-500">
              The details must match the identity document you will upload in the next step.
            </span>
          </span>
        </label>

        {errors.confirmation?.message ? (
          <p
            role="alert"
            className="mt-2 flex items-start gap-1.5 text-[10px] font-medium text-red-600"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0"
            />

            {errors.confirmation.message}
          </p>
        ) : null}
      </section>

      {/* ===================================================
       * SECURITY NOTICE
       * ================================================= */}

      <div className="flex items-start gap-3 rounded-[18px] border border-emerald-100 bg-emerald-50/70 p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <LockKeyhole
            aria-hidden="true"
            className="size-4"
            strokeWidth={2}
          />
        </span>

        <div>
          <p className="text-[11px] font-bold text-emerald-950">
            Your information is protected
          </p>

          <p className="mt-1 text-[9px] leading-4 text-emerald-800/75">
            Your personal information is transmitted securely and used only for identity verification, account security and regulatory compliance.
          </p>
        </div>
      </div>

      {/* ===================================================
       * SERVER MESSAGES
       * ================================================= */}

      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[16px] border border-red-200 bg-red-50 p-3.5 text-[11px] font-medium leading-5 text-red-700"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
            strokeWidth={2}
          />

          <span>{serverError}</span>
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-[16px] border border-emerald-200 bg-emerald-50 p-3.5 text-[11px] font-medium leading-5 text-emerald-700"
        >
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
            strokeWidth={2}
          />

          <span>{successMessage}</span>
        </div>
      ) : null}

      {/* ===================================================
       * SUBMIT ACTION
       * ================================================= */}

      {showSubmitButton ? (
        <div className="pt-1">
          <button
            type="submit"
            disabled={
              fieldsDisabled ||
              (!isDirty &&
                isSubmitSuccessful)
            }
            className={cn(
              [
                "inline-flex min-h-13",
                "w-full items-center",
                "justify-center gap-2",
                "rounded-[16px] px-5",
                "text-[14px] font-bold",
                "text-white",
                "transition duration-200",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-violet-500",
                "focus-visible:ring-offset-2",
              ],
              fieldsDisabled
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
                    "shadow-[0_12px_30px_rgba(79,70,229,0.22)]",
                    "hover:-translate-y-0.5",
                    "hover:shadow-[0_16px_36px_rgba(79,70,229,0.28)]",
                    "active:translate-y-0",
                  ],
            )}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-[18px] animate-spin"
                  strokeWidth={2}
                />

                <span>
                  {submittingLabel}
                </span>
              </>
            ) : (
              submitLabel
            )}
          </button>
        </div>
      ) : null}
    </form>
  );
}

export default PersonalInformationForm;