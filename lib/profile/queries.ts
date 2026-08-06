import {
  AccountStatus,
  Prisma,
  SessionStatus,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const profileUserSelect = {
  id: true,
  publicId: true,
  firstName: true,
  middleName: true,
  lastName: true,
  email: true,
  normalizedEmail: true,
  phone: true,
  phoneCountryCode: true,
  role: true,
  status: true,
  preferredLanguage: true,
  timezone: true,
  countryCode: true,
  emailVerifiedAt: true,
  phoneVerifiedAt: true,
  twoFactorEnabled: true,
  lastLoginAt: true,
  passwordChangedAt: true,
  createdAt: true,
  updatedAt: true,
  profile: {
    select: {
      id: true,
      userId: true,
      dateOfBirth: true,
      nationalityCode: true,
      residenceCountryCode: true,
      avatarUrl: true,
      avatarPath: true,
      streetAddress: true,
      addressLine2: true,
      city: true,
      state: true,
      postalCode: true,
      occupation: true,
      employerName: true,
      annualIncome: true,
      incomeCurrency: true,
      sourceOfFunds: true,
      taxResidenceCountry: true,
      taxIdentificationNo: true,
      riskLevel: true,
      preferredLanguage: true,
      timezone: true,
      createdAt: true,
      updatedAt: true,
    },
  },
  addresses: {
    where: {
      isPrimary: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
    take: 1,
    select: {
      id: true,
      label: true,
      line1: true,
      line2: true,
      city: true,
      stateRegion: true,
      postalCode: true,
      countryCode: true,
      isPrimary: true,
      isVerified: true,
      verifiedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  },
  accounts: {
    where: {
      status: {
        in: [AccountStatus.ACTIVE, AccountStatus.PENDING],
      },
    },
    orderBy: [{ openedAt: "asc" }, { createdAt: "asc" }],
    take: 1,
    select: {
      id: true,
      publicId: true,
      accountNumber: true,
      iban: true,
      normalizedIban: true,
      bic: true,
      displayName: true,
      currency: true,
      countryCode: true,
      status: true,
      availableBalance: true,
      currentBalance: true,
      reservedBalance: true,
      openedAt: true,
    },
  },
  kycCase: {
    select: {
      id: true,
      status: true,
      riskLevel: true,
      submittedAt: true,
      reviewedAt: true,
      verifiedAt: true,
      expiresAt: true,
    },
  },
} satisfies Prisma.UserSelect;

export type ProfileUserRecord = Prisma.UserGetPayload<{
  select: typeof profileUserSelect;
}>;

export function getProfileByUserId(
  userId: string,
): Promise<ProfileUserRecord | null> {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: profileUserSelect,
  });
}

export function getProfileCredentialsByUserId(userId: string) {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      email: true,
      normalizedEmail: true,
      phone: true,
      phoneCountryCode: true,
      passwordHash: true,
      passwordChangedAt: true,
      emailVerifiedAt: true,
      phoneVerifiedAt: true,
    },
  });
}

export function findUserByNormalizedEmail(
  normalizedEmail: string,
  excludedUserId?: string,
) {
  return prisma.user.findFirst({
    where: {
      normalizedEmail,
      ...(excludedUserId
        ? {
            id: {
              not: excludedUserId,
            },
          }
        : {}),
    },
    select: {
      id: true,
      email: true,
      normalizedEmail: true,
    },
  });
}

export function findUserByPhone(
  phone: string,
  excludedUserId?: string,
) {
  return prisma.user.findFirst({
    where: {
      phone,
      ...(excludedUserId
        ? {
            id: {
              not: excludedUserId,
            },
          }
        : {}),
    },
    select: {
      id: true,
      phone: true,
    },
  });
}

export function getLatestEmailChangeRequest(userId: string) {
  return prisma.emailChangeRequest.findFirst({
    where: {
      userId,
      verifiedAt: null,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export function getLatestPhoneVerificationCode(
  userId: string,
  phone?: string,
) {
  return prisma.phoneVerificationCode.findFirst({
    where: {
      userId,
      verifiedAt: null,
      ...(phone ? { phone } : {}),
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export function revokeOtherActiveSessions({
  userId,
  currentSessionId,
  reason = "PASSWORD_CHANGED",
}: {
  userId: string;
  currentSessionId?: string | null;
  reason?: string;
}) {
  const now = new Date();

  return prisma.session.updateMany({
    where: {
      userId,
      status: SessionStatus.ACTIVE,
      ...(currentSessionId
        ? {
            id: {
              not: currentSessionId,
            },
          }
        : {}),
    },
    data: {
      status: SessionStatus.REVOKED,
      revokedAt: now,
      revokeReason: reason,
    },
  });
}
