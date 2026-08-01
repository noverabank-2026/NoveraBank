import {
  UserRole,
  UserStatus,
} from "@prisma/client";
import { hash } from "bcryptjs";

import { prisma } from "../lib/prisma";

const ADMIN_EMAIL = "admin@my-novera.com";
const ADMIN_NORMALIZED_EMAIL = ADMIN_EMAIL.toLowerCase();

function getRequiredEnvironmentVariable(
  name: string,
): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}`,
    );
  }

  return value;
}

function getOptionalEnvironmentVariable(
  name: string,
  fallback: string,
): string {
  return process.env[name]?.trim() || fallback;
}

function validateCountryCode(value: string): string {
  const normalized = value.toUpperCase();

  if (!/^[A-Z]{2}$/.test(normalized)) {
    throw new Error(
      "SUPER_ADMIN_COUNTRY_CODE must contain exactly 2 letters.",
    );
  }

  return normalized;
}

function validatePassword(password: string): void {
  if (password.length < 12) {
    throw new Error(
      "SUPER_ADMIN_PASSWORD must contain at least 12 characters.",
    );
  }

  const containsUppercase = /[A-Z]/.test(password);
  const containsLowercase = /[a-z]/.test(password);
  const containsNumber = /\d/.test(password);
  const containsSpecialCharacter =
    /[^A-Za-z0-9]/.test(password);

  if (
    !containsUppercase ||
    !containsLowercase ||
    !containsNumber ||
    !containsSpecialCharacter
  ) {
    throw new Error(
      [
        "SUPER_ADMIN_PASSWORD must contain:",
        "- one uppercase letter",
        "- one lowercase letter",
        "- one number",
        "- one special character",
      ].join("\n"),
    );
  }
}

async function createOrUpdateSuperAdmin(): Promise<void> {
  const password = getRequiredEnvironmentVariable(
    "SUPER_ADMIN_PASSWORD",
  );

  validatePassword(password);

  const firstName =
    getOptionalEnvironmentVariable(
      "SUPER_ADMIN_FIRST_NAME",
      "Novera",
    );

  const lastName =
    getOptionalEnvironmentVariable(
      "SUPER_ADMIN_LAST_NAME",
      "Administrator",
    );

  const countryCode = validateCountryCode(
    getOptionalEnvironmentVariable(
      "SUPER_ADMIN_COUNTRY_CODE",
      "DE",
    ),
  );

  const timezone =
    getOptionalEnvironmentVariable(
      "SUPER_ADMIN_TIMEZONE",
      "Europe/Berlin",
    );

  const preferredLanguage =
    getOptionalEnvironmentVariable(
      "SUPER_ADMIN_LANGUAGE",
      "en",
    );

  const passwordHash = await hash(password, 12);
  const now = new Date();

  const existingUser = await prisma.user.findUnique({
    where: {
      normalizedEmail: ADMIN_NORMALIZED_EMAIL,
    },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
    },
  });

  const superAdmin = await prisma.user.upsert({
    where: {
      normalizedEmail: ADMIN_NORMALIZED_EMAIL,
    },

    update: {
      email: ADMIN_EMAIL,
      normalizedEmail: ADMIN_NORMALIZED_EMAIL,
      firstName,
      middleName: null,
      lastName,
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      countryCode,
      preferredLanguage,
      timezone,
      emailVerifiedAt: now,
      failedLoginAttempts: 0,
      lockedUntil: null,
      deletedAt: null,
      passwordChangedAt: now,
    },

    create: {
      firstName,
      middleName: null,
      lastName,
      email: ADMIN_EMAIL,
      normalizedEmail: ADMIN_NORMALIZED_EMAIL,
      phone: null,
      phoneCountryCode: null,
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      preferredLanguage,
      timezone,
      countryCode,
      emailVerifiedAt: now,
      phoneVerifiedAt: null,
      twoFactorEnabled: false,
      failedLoginAttempts: 0,
      lockedUntil: null,
      passwordChangedAt: now,
      termsAcceptedAt: now,
      privacyAcceptedAt: now,
      marketingConsent: false,
      marketingConsentUpdatedAt: null,
      deletedAt: null,
    },

    select: {
      id: true,
      publicId: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      status: true,
      countryCode: true,
      emailVerifiedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  console.log("");
  console.log(
    existingUser
      ? "Super Admin updated successfully."
      : "Super Admin created successfully.",
  );
  console.log("----------------------------------------");
  console.log(`ID: ${superAdmin.id}`);
  console.log(`Public ID: ${superAdmin.publicId}`);
  console.log(`Name: ${superAdmin.firstName} ${superAdmin.lastName}`);
  console.log(`Email: ${superAdmin.email}`);
  console.log(`Role: ${superAdmin.role}`);
  console.log(`Status: ${superAdmin.status}`);
  console.log(`Country: ${superAdmin.countryCode}`);
  console.log(
    `Email verified: ${superAdmin.emailVerifiedAt ? "Yes" : "No"}`,
  );
  console.log("----------------------------------------");
  console.log(
    "The password was not printed for security reasons.",
  );
  console.log("");
}

async function main(): Promise<void> {
  try {
    await createOrUpdateSuperAdmin();
  } catch (error: unknown) {
    console.error("");
    console.error(
      "Unable to create or update the Super Admin account.",
    );

    console.error(
      error instanceof Error
        ? error.message
        : error,
    );

    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();