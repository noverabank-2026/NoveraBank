import { z } from "zod";

const nullableTrimmedString = (maximum: number) =>
  z
    .union([
      z.string().trim().max(maximum),
      z.literal(""),
      z.null(),
      z.undefined(),
    ])
    .transform((value) => {
      if (value === undefined || value === null || value === "") {
        return null;
      }

      return value;
    });

export const profileEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.")
  .max(320, "Email address is too long.");

export const profilePhoneSchema = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number.")
  .max(32, "Phone number is too long.")
  .regex(
    /^\+[1-9]\d{6,14}$/,
    "Use an international phone number such as +491234567890.",
  );

export const profilePhoneCountryCodeSchema = z
  .string()
  .trim()
  .min(2)
  .max(8)
  .regex(/^\+[1-9]\d{0,6}$/, "Enter a valid dialing code.");

export const updateProfileContactSchema = z
  .object({
    email: profileEmailSchema.optional(),
    phone: z
      .union([
        profilePhoneSchema,
        z.literal(""),
        z.null(),
        z.undefined(),
      ])
      .transform((value) => {
        if (value === undefined || value === null || value === "") {
          return null;
        }

        return value;
      })
      .optional(),
    phoneCountryCode: z
      .union([
        profilePhoneCountryCodeSchema,
        z.literal(""),
        z.null(),
        z.undefined(),
      ])
      .transform((value) => {
        if (value === undefined || value === null || value === "") {
          return null;
        }

        return value;
      })
      .optional(),
  })
  .strict()
  .refine(
    (value) =>
      value.email !== undefined ||
      value.phone !== undefined ||
      value.phoneCountryCode !== undefined,
    {
      message: "Provide at least one contact field to update.",
    },
  )
  .superRefine((value, context) => {
    if (value.phone && !value.phoneCountryCode) {
      context.addIssue({
        code: "custom",
        path: ["phoneCountryCode"],
        message: "The dialing code is required for a phone number.",
      });
    }

    if (!value.phone && value.phoneCountryCode) {
      context.addIssue({
        code: "custom",
        path: ["phone"],
        message: "The phone number is required with a dialing code.",
      });
    }

    if (
      value.phone &&
      value.phoneCountryCode &&
      !value.phone.startsWith(value.phoneCountryCode)
    ) {
      context.addIssue({
        code: "custom",
        path: ["phone"],
        message: "The phone number must start with the selected dialing code.",
      });
    }
  });

export const updateProfileAddressSchema = z
  .object({
    streetAddress: z
      .string()
      .trim()
      .min(3, "Enter a valid street address.")
      .max(255),
    addressLine2: nullableTrimmedString(255).optional(),
    city: z
      .string()
      .trim()
      .min(2, "Enter a valid city.")
      .max(120),
    state: nullableTrimmedString(120).optional(),
    postalCode: z
      .string()
      .trim()
      .min(2, "Enter a valid postal code.")
      .max(32),
    countryCode: z
      .string()
      .trim()
      .length(2, "Country code must contain two letters.")
      .regex(/^[A-Za-z]{2}$/, "Enter a valid country code.")
      .transform((value) => value.toUpperCase()),
  })
  .strict();

const strongPasswordSchema = z
  .string()
  .min(12, "Password must contain at least 12 characters.")
  .max(128, "Password is too long.")
  .regex(/[a-z]/, "Password must contain a lowercase letter.")
  .regex(/[A-Z]/, "Password must contain an uppercase letter.")
  .regex(/\d/, "Password must contain a number.")
  .regex(
    /[^A-Za-z0-9]/,
    "Password must contain a special character.",
  );

export const changeProfilePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Enter your current password.")
      .max(255),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.newPassword !== value.confirmPassword) {
      context.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "The password confirmation does not match.",
      });
    }

    if (value.currentPassword === value.newPassword) {
      context.addIssue({
        code: "custom",
        path: ["newPassword"],
        message: "Choose a password different from your current password.",
      });
    }
  });

export const verifyProfileCodeSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Enter the six-digit verification code."),
  })
  .strict();

export const requestPhoneVerificationSchema = z
  .object({
    phone: profilePhoneSchema,
    phoneCountryCode: profilePhoneCountryCodeSchema,
  })
  .strict()
  .refine(
    (value) => value.phone.startsWith(value.phoneCountryCode),
    {
      path: ["phone"],
      message: "The phone number must start with the selected dialing code.",
    },
  );

export type UpdateProfileContactValues = z.infer<
  typeof updateProfileContactSchema
>;

export type UpdateProfileAddressValues = z.infer<
  typeof updateProfileAddressSchema
>;

export type ChangeProfilePasswordValues = z.infer<
  typeof changeProfilePasswordSchema
>;

export type VerifyProfileCodeValues = z.infer<
  typeof verifyProfileCodeSchema
>;

export type RequestPhoneVerificationValues = z.infer<
  typeof requestPhoneVerificationSchema
>;

export function normalizeProfileEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeProfilePhone(
  value: string | null | undefined,
): string | null {
  if (!value) {
    return null;
  }

  return value.replace(/[\s().-]/g, "");
}
