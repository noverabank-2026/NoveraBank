import {
  UserRole,
  UserStatus,
} from "@prisma/client";
import { hash } from "bcryptjs";

import { prisma } from "../lib/prisma";

const DEFAULT_ADMIN_EMAIL = "admin@my-novera.com";
const PASSWORD_HASH_ROUNDS = 12;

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

function normalizeEmail(value: string): string {
  const normalized = value.trim().toLowerCase();

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
  ) {
    throw new Error(
      "SUPER_ADMIN_EMAIL must contain a valid email address.",
    );
  }

  return normalized;
}

function validateCountryCode(value: string): string {
  const normalized = value.trim().toUpperCase();

  if (!/^[A-Z]{2}$/.test(normalized)) {
    throw new Error(
      "SUPER_ADMIN_COUNTRY_CODE must contain exactly 2 letters.",
    );
  }

  return normalized;
}

function validateLanguage(value: string): string {
  const normalized = value.trim().toLowerCase();

  if (!/^[a-z]{2}(-[a-z]{2})?$/.test(normalized)) {
    throw new Error(
      "SUPER_ADMIN_LANGUAGE must use a valid language code such as en or en-us.",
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

function printSuperAdminResult({
  created,
  user,
}: {
  created: boolean;
  user: {
    id: string;
    publicId: string;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    countryCode: string;
    emailVerifiedAt: Date | null;
  };
}): void {
  console.log("");
  console.log(
    created
      ? "Super Admin created successfully."
      : "Super Admin updated successfully.",
  );
  console.log("----------------------------------------");
  console.log(`ID: ${user.id}`);
  console.log(`Public ID: ${user.publicId}`);
  console.log(
    `Name: ${user.firstName} ${user.lastName}`,
  );
  console.log(`Email: ${user.email}`);
  console.log(`Role: ${user.role}`);
  console.log(`Status: ${user.status}`);
  console.log(`Country: ${user.countryCode}`);
  console.log(
    `Email verified: ${
      user.emailVerifiedAt ? "Yes" : "No"
    }`,
  );
  console.log("----------------------------------------");
  console.log(
    "The password was not printed for security reasons.",
  );
  console.log("");
}

async function createOrUpdateSuperAdmin(): Promise<void> {
  const email = normalizeEmail(
    getOptionalEnvironmentVariable(
      "SUPER_ADMIN_EMAIL",
      DEFAULT_ADMIN_EMAIL,
    ),
  );

  const password = getRequiredEnvironmentVariable(
    "SUPER_ADMIN_PASSWORD",
  );

  validatePassword(password);

  const firstName = getOptionalEnvironmentVariable(
    "SUPER_ADMIN_FIRST_NAME",
    "Novera",
  );

  const lastName = getOptionalEnvironmentVariable(
    "SUPER_ADMIN_LAST_NAME",
    "Administrator",
  );

  const countryCode = validateCountryCode(
    getOptionalEnvironmentVariable(
      "SUPER_ADMIN_COUNTRY_CODE",
      "DE",
    ),
  );

  const timezone = getOptionalEnvironmentVariable(
    "SUPER_ADMIN_TIMEZONE",
    "Europe/Berlin",
  );

  const preferredLanguage = validateLanguage(
    getOptionalEnvironmentVariable(
      "SUPER_ADMIN_LANGUAGE",
      "en",
    ),
  );

  const passwordHash = await hash(
    password,
    PASSWORD_HASH_ROUNDS,
  );

  const now = new Date();

  const existingUser =
    await prisma.user.findUnique({
      where: {
        normalizedEmail: email,
      },
      select: {
        id: true,
      },
    });

  const superAdmin = await prisma.user.upsert({
    where: {
      normalizedEmail: email,
    },

    update: {
      email,
      normalizedEmail: email,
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
      email,
      normalizedEmail: email,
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
    },
  });

  printSuperAdminResult({
    created: !existingUser,
    user: superAdmin,
  });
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
        : String(error),
    );

    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();
