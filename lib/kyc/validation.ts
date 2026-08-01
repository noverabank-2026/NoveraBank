import { z } from "zod";

const nullableText = (maximumLength: number) =>
  z
    .string()
    .trim()
    .max(maximumLength)
    .optional()
    .nullable()
    .transform((value) => value?.trim() || null);

export const kycPersonalInformationSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, "First name must contain at least 2 characters.")
      .max(100, "First name must not exceed 100 characters."),

    middleName: nullableText(100),

    lastName: z
      .string()
      .trim()
      .min(2, "Last name must contain at least 2 characters.")
      .max(100, "Last name must not exceed 100 characters."),

    dateOfBirth: z
      .string()
      .trim()
      .regex(
        /^\d{4}-\d{2}-\d{2}$/,
        "Date of birth must use YYYY-MM-DD.",
      ),

    nationalityCode: z
      .string()
      .trim()
      .length(2, "Nationality must use a two-letter country code.")
      .transform((value) => value.toUpperCase()),

    residenceCountryCode: z
      .string()
      .trim()
      .length(
        2,
        "Country of residence must use a two-letter country code.",
      )
      .transform((value) => value.toUpperCase()),

    phone: z
      .string()
      .trim()
      .min(6, "Phone number is too short.")
      .max(32, "Phone number is too long.")
      .optional()
      .nullable()
      .transform((value) => value?.trim() || null),

    addressLine1: z
      .string()
      .trim()
      .min(5, "Residential address is required.")
      .max(255, "Address must not exceed 255 characters."),

    addressLine2: nullableText(255),

    city: z
      .string()
      .trim()
      .min(2, "City is required.")
      .max(120, "City must not exceed 120 characters."),

    stateRegion: nullableText(120),

    postalCode: z
      .string()
      .trim()
      .min(2, "Postal code is required.")
      .max(32, "Postal code must not exceed 32 characters."),

    countryCode: z
      .string()
      .trim()
      .length(2, "Address country must use a two-letter country code.")
      .transform((value) => value.toUpperCase()),
  })
  .strict();

export const kycSubmitSchema = z
  .object({
    confirmation: z.boolean().refine((value) => value === true, {
      message:
        "You must confirm that your information is complete and accurate.",
    }),
  })
  .strict();

export const clientDocumentTypeSchema = z.enum([
  "PASSPORT",
  "NATIONAL_ID",
  "DRIVER_LICENSE",
  "DRIVING_LICENSE",
  "RESIDENCE_PERMIT",
]);

export type KycPersonalInformationValues = z.infer<
  typeof kycPersonalInformationSchema
>;

export type KycSubmitValues = z.infer<typeof kycSubmitSchema>;

export type ClientDocumentTypeValue = z.infer<
  typeof clientDocumentTypeSchema
>;

export function parseDateOfBirth(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    throw new Error("The date of birth is invalid.");
  }

  const today = new Date();

  const minimumAdultDate = new Date(
    Date.UTC(
      today.getUTCFullYear() - 18,
      today.getUTCMonth(),
      today.getUTCDate(),
    ),
  );

  const maximumAgeDate = new Date(
    Date.UTC(
      today.getUTCFullYear() - 120,
      today.getUTCMonth(),
      today.getUTCDate(),
    ),
  );

  if (date > minimumAdultDate) {
    throw new Error("You must be at least 18 years old.");
  }

  if (date < maximumAgeDate) {
    throw new Error("The date of birth is invalid.");
  }

  return date;
}

export function formatZodFieldErrors(
  error: z.ZodError,
): Record<string, string[]> {
  const result: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];

    if (typeof field !== "string") {
      continue;
    }

    const existingMessages = result[field] ?? [];

    if (!existingMessages.includes(issue.message)) {
      existingMessages.push(issue.message);
    }

    result[field] = existingMessages;
  }

  return result;
}