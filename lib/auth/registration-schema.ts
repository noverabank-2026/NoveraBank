import { z } from "zod";

import {
  getCountryByCode,
  isValidPhoneForCountry,
  isValidPostalCodeForCountry,
  normalizeInternationalPhoneNumber,
} from "@/lib/auth/countries";

const NAME_PATTERN = /^[\p{L}\p{M}' -]+$/u;
const CITY_PATTERN = /^[\p{L}\p{M}\d.' -]+$/u;
const PHONE_INPUT_PATTERN = /^[+\d\s().-]+$/;

const PASSWORD_UPPERCASE_PATTERN = /[A-Z]/;
const PASSWORD_NUMBER_PATTERN = /\d/;
const PASSWORD_SPECIAL_CHARACTER_PATTERN =
  /[^A-Za-z0-9]/;

const E164_PHONE_PATTERN = /^\+[1-9]\d{6,14}$/;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

function normalizeCountryCode(value: string): string {
  return value.trim().toUpperCase();
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function normalizePostalCode(value: string): string {
  return value.trim().toUpperCase();
}

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function safelyNormalizePhoneNumber(
  countryCode: string,
  phone: string,
): string {
  const country = getCountryByCode(
    normalizeCountryCode(countryCode),
  );

  if (!country) {
    return "";
  }

  try {
    return normalizeInternationalPhoneNumber(
      country,
      phone,
    )
      .replace(/[^\d+]/g, "")
      .trim();
  } catch {
    return "";
  }
}

function safelyValidatePhoneNumber(
  countryCode: string,
  phone: string,
): boolean {
  const country = getCountryByCode(
    normalizeCountryCode(countryCode),
  );

  if (!country) {
    return false;
  }

  const normalizedPhone = safelyNormalizePhoneNumber(
    country.code,
    phone,
  );

  if (!E164_PHONE_PATTERN.test(normalizedPhone)) {
    return false;
  }

  try {
    return isValidPhoneForCountry(
      country,
      normalizedPhone,
    );
  } catch {
    return false;
  }
}

function safelyValidatePostalCode(
  countryCode: string,
  postalCode: string,
): boolean {
  const country = getCountryByCode(
    normalizeCountryCode(countryCode),
  );

  if (!country) {
    return false;
  }

  try {
    return isValidPostalCodeForCountry(
      country,
      normalizePostalCode(postalCode),
    );
  } catch {
    return false;
  }
}

const registrationBaseSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name is required.")
    .min(
      2,
      "First name must contain at least 2 characters.",
    )
    .max(
      60,
      "First name must contain no more than 60 characters.",
    )
    .regex(
      NAME_PATTERN,
      "First name contains unsupported characters.",
    ),

  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required.")
    .min(
      2,
      "Last name must contain at least 2 characters.",
    )
    .max(
      60,
      "Last name must contain no more than 60 characters.",
    )
    .regex(
      NAME_PATTERN,
      "Last name contains unsupported characters.",
    ),

  countryCode: z
    .string()
    .trim()
    .transform(normalizeCountryCode)
    .refine(
      (value) => value.length === 2,
      "Please select a valid country.",
    ),

  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required.")
    .max(
      30,
      "Phone number must contain no more than 30 characters.",
    )
    .regex(
      PHONE_INPUT_PATTERN,
      "Phone number contains invalid characters.",
    ),

  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address.")
    .max(
      254,
      "Email address must contain no more than 254 characters.",
    )
    .transform(normalizeEmail),

  city: z
    .string()
    .trim()
    .min(1, "City is required.")
    .min(
      2,
      "City must contain at least 2 characters.",
    )
    .max(
      100,
      "City must contain no more than 100 characters.",
    )
    .regex(
      CITY_PATTERN,
      "City contains unsupported characters.",
    ),

  postalCode: z
    .string()
    .trim()
    .min(1, "Postal code is required.")
    .max(
      20,
      "Postal code must contain no more than 20 characters.",
    ),

  address: z
    .string()
    .trim()
    .min(1, "Address is required.")
    .min(
      5,
      "Address must contain at least 5 characters.",
    )
    .max(
      200,
      "Address must contain no more than 200 characters.",
    ),

  password: z
    .string()
    .min(
      PASSWORD_MIN_LENGTH,
      `Password must contain at least ${PASSWORD_MIN_LENGTH} characters.`,
    )
    .max(
      PASSWORD_MAX_LENGTH,
      `Password must contain no more than ${PASSWORD_MAX_LENGTH} characters.`,
    )
    .regex(
      PASSWORD_UPPERCASE_PATTERN,
      "Password must contain at least one uppercase letter.",
    )
    .regex(
      PASSWORD_NUMBER_PATTERN,
      "Password must contain at least one number.",
    )
    .regex(
      PASSWORD_SPECIAL_CHARACTER_PATTERN,
      "Password must contain at least one special character.",
    ),

  acceptTerms: z.literal(true, {
    error:
      "You must accept the Terms of Service and Privacy Policy.",
  }),
});

export const registrationSchema =
  registrationBaseSchema.superRefine(
    (data, context) => {
      const country = getCountryByCode(
        data.countryCode,
      );

      if (!country) {
        context.addIssue({
          code: "custom",
          path: ["countryCode"],
          message:
            "This country is not currently supported by Novera Bank.",
        });

        return;
      }

      const normalizedPhone =
        safelyNormalizePhoneNumber(
          country.code,
          data.phone,
        );

      if (
        !normalizedPhone ||
        !E164_PHONE_PATTERN.test(normalizedPhone) ||
        !safelyValidatePhoneNumber(
          country.code,
          normalizedPhone,
        )
      ) {
        context.addIssue({
          code: "custom",
          path: ["phone"],
          message: `Please enter a valid phone number for ${country.name}.`,
        });
      }

      if (
        !safelyValidatePostalCode(
          country.code,
          data.postalCode,
        )
      ) {
        context.addIssue({
          code: "custom",
          path: ["postalCode"],
          message: `Please enter a valid postal code for ${country.name}.`,
        });
      }
    },
  );

export type RegistrationFormInput = z.input<
  typeof registrationSchema
>;

export type RegistrationFormData = z.output<
  typeof registrationSchema
>;

export type PasswordRequirements = {
  minimumLength: boolean;
  uppercase: boolean;
  number: boolean;
  specialCharacter: boolean;
};

export function getPasswordRequirements(
  password: string,
): PasswordRequirements {
  return {
    minimumLength:
      password.length >= PASSWORD_MIN_LENGTH,

    uppercase:
      PASSWORD_UPPERCASE_PATTERN.test(password),

    number:
      PASSWORD_NUMBER_PATTERN.test(password),

    specialCharacter:
      PASSWORD_SPECIAL_CHARACTER_PATTERN.test(
        password,
      ),
  };
}

export function isPasswordStrong(
  password: string,
): boolean {
  const requirements =
    getPasswordRequirements(password);

  return Object.values(requirements).every(Boolean);
}

export type NormalizedRegistrationData =
  RegistrationFormData & {
    phone: string;
    dialCode: string;
    countryName: string;
  };

export function normalizeRegistrationData(
  data: RegistrationFormData,
): NormalizedRegistrationData {
  const normalizedCountryCode =
    normalizeCountryCode(data.countryCode);

  const country = getCountryByCode(
    normalizedCountryCode,
  );

  if (!country) {
    throw new Error(
      "Cannot normalize registration data for an unsupported country.",
    );
  }

  const normalizedPhone =
    safelyNormalizePhoneNumber(
      country.code,
      data.phone,
    );

  if (
    !normalizedPhone ||
    !E164_PHONE_PATTERN.test(normalizedPhone)
  ) {
    throw new Error(
      `Cannot normalize the phone number for ${country.name}.`,
    );
  }

  return {
    ...data,

    firstName: normalizeText(data.firstName),

    lastName: normalizeText(data.lastName),

    countryCode: normalizedCountryCode,

    email: normalizeEmail(data.email),

    city: normalizeText(data.city),

    postalCode: normalizePostalCode(
      data.postalCode,
    ),

    address: normalizeText(data.address),

    phone: normalizedPhone,

    dialCode: country.dialCode,

    countryName: country.name,
  };
}