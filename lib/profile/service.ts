import {
  createHash,
  randomInt,
} from "node:crypto";

import {
  SessionStatus,
} from "@prisma/client";
import {
  compare,
  hash,
} from "bcryptjs";

import {
  findUserByNormalizedEmail,
  findUserByPhone,
  getProfileByUserId,
  getProfileCredentialsByUserId,
  revokeOtherActiveSessions,
} from "@/lib/profile/queries";
import {
  normalizeProfileEmail,
  normalizeProfilePhone,
} from "@/lib/profile/validation";
import type {
  ChangeProfilePasswordInput,
  ChangeProfilePasswordResult,
  ProfileAddress,
  ProfileResponse,
  UpdateProfileAddressInput,
  UpdateProfileAddressResult,
  UpdateProfileContactInput,
  UpdateProfileContactResult,
} from "@/lib/profile/types";
import {
  ProfileError,
  buildProfileFullName,
} from "@/lib/profile/types";
import { prisma } from "@/lib/prisma";

const PROFILE_CODE_TTL_MINUTES = 10;
const PASSWORD_HASH_ROUNDS = 12;

function toIso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

function generateVerificationCode(): string {
  return randomInt(100_000, 1_000_000).toString();
}

function hashVerificationCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

function serializePrimaryAddress(
  address:
    | {
        id: string;
        label: string | null;
        line1: string;
        line2: string | null;
        city: string;
        stateRegion: string | null;
        postalCode: string;
        countryCode: string;
        isPrimary: boolean;
        isVerified: boolean;
        verifiedAt: Date | null;
        createdAt: Date;
        updatedAt: Date;
      }
    | null
    | undefined,
): ProfileAddress | null {
  if (!address) {
    return null;
  }

  return {
    id: address.id,
    label: address.label,
    line1: address.line1,
    line2: address.line2,
    city: address.city,
    stateRegion: address.stateRegion,
    postalCode: address.postalCode,
    countryCode: address.countryCode,
    isPrimary: address.isPrimary,
    isVerified: address.isVerified,
    verifiedAt: toIso(address.verifiedAt),
    createdAt: address.createdAt.toISOString(),
    updatedAt: address.updatedAt.toISOString(),
  };
}

export async function getCustomerProfile(
  userId: string,
): Promise<ProfileResponse> {
  const user = await getProfileByUserId(userId);

  if (!user) {
    throw new ProfileError(
      "USER_NOT_FOUND",
      "The customer account was not found.",
      404,
    );
  }

  const customerProfile = user.profile
    ? {
        id: user.profile.id,
        userId: user.profile.userId,
        dateOfBirth: user.profile.dateOfBirth
          .toISOString()
          .slice(0, 10),
        nationalityCode: user.profile.nationalityCode,
        residenceCountryCode:
          user.profile.residenceCountryCode,
        avatarUrl: user.profile.avatarUrl,
        avatarPath: user.profile.avatarPath,
        streetAddress: user.profile.streetAddress,
        addressLine2: user.profile.addressLine2,
        city: user.profile.city,
        state: user.profile.state,
        postalCode: user.profile.postalCode,
        occupation: user.profile.occupation,
        employerName: user.profile.employerName,
        annualIncome:
          user.profile.annualIncome?.toString() ?? null,
        incomeCurrency: user.profile.incomeCurrency,
        sourceOfFunds: user.profile.sourceOfFunds,
        taxResidenceCountry:
          user.profile.taxResidenceCountry,
        taxIdentificationNo:
          user.profile.taxIdentificationNo,
        riskLevel: user.profile.riskLevel,
        preferredLanguage:
          user.profile.preferredLanguage,
        timezone: user.profile.timezone,
        createdAt:
          user.profile.createdAt.toISOString(),
        updatedAt:
          user.profile.updatedAt.toISOString(),
      }
    : null;

  const account = user.accounts[0] ?? null;
  const kyc = user.kycCase;

  return {
    success: true,
    profile: {
      identity: {
        id: user.id,
        publicId: user.publicId,
        firstName: user.firstName,
        middleName: user.middleName,
        lastName: user.lastName,
        fullName: buildProfileFullName(user),
        email: user.email,
        phone: user.phone,
        phoneCountryCode: user.phoneCountryCode,
        countryCode: user.countryCode,
        role: user.role,
        status: user.status,
        preferredLanguage: user.preferredLanguage,
        timezone: user.timezone,
        emailVerifiedAt: toIso(user.emailVerifiedAt),
        phoneVerifiedAt: toIso(user.phoneVerifiedAt),
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      },
      customerProfile,
      primaryAddress: serializePrimaryAddress(
        user.addresses[0],
      ),
      primaryAccount: account
        ? {
            id: account.id,
            publicId: account.publicId,
            accountNumber: account.accountNumber,
            iban: account.iban,
            normalizedIban: account.normalizedIban,
            bic: account.bic,
            displayName: account.displayName,
            currency: account.currency,
            countryCode: account.countryCode,
            status: account.status,
            availableBalance:
              account.availableBalance.toString(),
            currentBalance:
              account.currentBalance.toString(),
            reservedBalance:
              account.reservedBalance.toString(),
            openedAt: toIso(account.openedAt),
          }
        : null,
      kyc: kyc
        ? {
            id: kyc.id,
            status: kyc.status,
            riskLevel: kyc.riskLevel,
            submittedAt: toIso(kyc.submittedAt),
            reviewedAt: toIso(kyc.reviewedAt),
            verifiedAt: toIso(kyc.verifiedAt),
            expiresAt: toIso(kyc.expiresAt),
          }
        : null,
      security: {
        twoFactorEnabled: user.twoFactorEnabled,
        passwordChangedAt: toIso(
          user.passwordChangedAt,
        ),
        lastLoginAt: toIso(user.lastLoginAt),
        emailVerified: Boolean(
          user.emailVerifiedAt,
        ),
        phoneVerified: Boolean(
          user.phoneVerifiedAt,
        ),
      },
    },
  };
}

export type UpdateProfileContactServiceResult =
  UpdateProfileContactResult & {
    emailVerificationCode?: string;
    emailVerificationExpiresAt?: string;
    phoneVerificationCode?: string;
    phoneVerificationExpiresAt?: string;
  };

export async function updateProfileContact({
  userId,
  input,
  ipAddress,
  userAgent,
}: {
  userId: string;
  input: UpdateProfileContactInput;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<UpdateProfileContactServiceResult> {
  const current = await getProfileCredentialsByUserId(userId);

  if (!current) {
    throw new ProfileError(
      "USER_NOT_FOUND",
      "The customer account was not found.",
      404,
    );
  }

  const requestedEmail =
    input.email !== undefined
      ? normalizeProfileEmail(input.email)
      : current.normalizedEmail;

  const requestedPhone =
    input.phone !== undefined
      ? normalizeProfilePhone(input.phone)
      : current.phone;

  const requestedPhoneCountryCode =
    input.phoneCountryCode !== undefined
      ? input.phoneCountryCode
      : current.phoneCountryCode;

  const emailChanged =
    requestedEmail !== current.normalizedEmail;
  const phoneChanged =
    requestedPhone !== current.phone ||
    requestedPhoneCountryCode !==
      current.phoneCountryCode;

  if (!emailChanged && !phoneChanged) {
    return {
      success: true,
      contact: {
        email: current.email,
        phone: current.phone,
        phoneCountryCode:
          current.phoneCountryCode,
        emailVerifiedAt: toIso(
          current.emailVerifiedAt,
        ),
        phoneVerifiedAt: toIso(
          current.phoneVerifiedAt,
        ),
      },
      emailVerificationRequired: false,
      phoneVerificationRequired: false,
      message: "No contact information changed.",
    };
  }

  if (emailChanged) {
    const existingEmail =
      await findUserByNormalizedEmail(
        requestedEmail,
        userId,
      );

    if (existingEmail) {
      throw new ProfileError(
        "EMAIL_ALREADY_IN_USE",
        "This email address is already associated with another account.",
        409,
      );
    }
  }

  if (phoneChanged && requestedPhone) {
    const existingPhone = await findUserByPhone(
      requestedPhone,
      userId,
    );

    if (existingPhone) {
      throw new ProfileError(
        "PHONE_ALREADY_IN_USE",
        "This phone number is already associated with another account.",
        409,
      );
    }
  }

  const emailCode = emailChanged
    ? generateVerificationCode()
    : null;
  const phoneCode =
    phoneChanged && requestedPhone
      ? generateVerificationCode()
      : null;

  const emailExpiresAt = emailCode
    ? new Date(
        Date.now() +
          PROFILE_CODE_TTL_MINUTES * 60_000,
      )
    : null;
  const phoneExpiresAt = phoneCode
    ? new Date(
        Date.now() +
          PROFILE_CODE_TTL_MINUTES * 60_000,
      )
    : null;

  const result = await prisma.$transaction(
    async (transaction) => {
      if (emailChanged && emailCode && emailExpiresAt) {
        await transaction.emailChangeRequest.deleteMany({
          where: {
            userId,
            verifiedAt: null,
          },
        });

        await transaction.emailChangeRequest.create({
          data: {
            userId,
            newEmail: requestedEmail,
            codeHash: hashVerificationCode(emailCode),
            expiresAt: emailExpiresAt,
          },
        });
      }

      if (
        phoneChanged &&
        requestedPhone &&
        phoneCode &&
        phoneExpiresAt
      ) {
        await transaction.phoneVerificationCode.deleteMany({
          where: {
            userId,
            verifiedAt: null,
          },
        });

        await transaction.phoneVerificationCode.create({
          data: {
            userId,
            phone: requestedPhone,
            codeHash: hashVerificationCode(phoneCode),
            expiresAt: phoneExpiresAt,
          },
        });
      }

      const updatedUser = await transaction.user.update({
        where: {
          id: userId,
        },
        data: {
          ...(phoneChanged
            ? {
                phone: requestedPhone,
                phoneCountryCode:
                  requestedPhoneCountryCode,
                phoneVerifiedAt: null,
              }
            : {}),
        },
        select: {
          email: true,
          phone: true,
          phoneCountryCode: true,
          emailVerifiedAt: true,
          phoneVerifiedAt: true,
        },
      });

      const auditRows: Array<{
        userId: string;
        action: "CONTACT_UPDATED";
        field: string;
        oldValue: string | null;
        newValue: string | null;
        ipAddress: string | null;
        userAgent: string | null;
      }> = [];

      if (emailChanged) {
        auditRows.push({
          userId,
          action:
            "CONTACT_UPDATED",
          field: "email",
          oldValue: current.email,
          newValue: requestedEmail,
          ipAddress: ipAddress ?? null,
          userAgent: userAgent ?? null,
        });
      }

      if (phoneChanged) {
        auditRows.push({
          userId,
          action:
            "CONTACT_UPDATED",
          field: "phone",
          oldValue: current.phone,
          newValue: requestedPhone,
          ipAddress: ipAddress ?? null,
          userAgent: userAgent ?? null,
        });
      }

      if (auditRows.length > 0) {
        await transaction.profileAuditLog.createMany({
          data: auditRows,
        });
      }

      return updatedUser;
    },
  );

  return {
    success: true,
    contact: {
      email: emailChanged
        ? requestedEmail
        : result.email,
      phone: result.phone,
      phoneCountryCode:
        result.phoneCountryCode,
      emailVerifiedAt: emailChanged
        ? null
        : toIso(result.emailVerifiedAt),
      phoneVerifiedAt: toIso(
        result.phoneVerifiedAt,
      ),
    },
    emailVerificationRequired: emailChanged,
    phoneVerificationRequired:
      phoneChanged && Boolean(requestedPhone),
    message:
      emailChanged || phoneChanged
        ? "Contact information updated. Complete any required verification."
        : "Contact information updated.",
    ...(emailCode && emailExpiresAt
      ? {
          emailVerificationCode: emailCode,
          emailVerificationExpiresAt:
            emailExpiresAt.toISOString(),
        }
      : {}),
    ...(phoneCode && phoneExpiresAt
      ? {
          phoneVerificationCode: phoneCode,
          phoneVerificationExpiresAt:
            phoneExpiresAt.toISOString(),
        }
      : {}),
  };
}

export async function updateProfileAddress({
  userId,
  input,
  ipAddress,
  userAgent,
}: {
  userId: string;
  input: UpdateProfileAddressInput;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<UpdateProfileAddressResult> {
  const existing = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      profile: {
        select: {
          id: true,
          streetAddress: true,
          addressLine2: true,
          city: true,
          state: true,
          postalCode: true,
          residenceCountryCode: true,
        },
      },
      addresses: {
        where: {
          isPrimary: true,
        },
        take: 1,
        orderBy: {
          updatedAt: "desc",
        },
      },
    },
  });

  if (!existing) {
    throw new ProfileError(
      "USER_NOT_FOUND",
      "The customer account was not found.",
      404,
    );
  }

  if (!existing.profile) {
    throw new ProfileError(
      "PROFILE_NOT_FOUND",
      "The customer profile was not found.",
      404,
    );
  }

  const now = new Date();

  const address = await prisma.$transaction(
    async (transaction) => {
      await transaction.customerProfile.update({
        where: {
          userId,
        },
        data: {
          streetAddress: input.streetAddress,
          addressLine2:
            input.addressLine2 ?? null,
          city: input.city,
          state: input.state ?? null,
          postalCode: input.postalCode,
          residenceCountryCode:
            input.countryCode,
        },
      });

      const currentPrimary =
        existing.addresses[0] ?? null;

      let updatedAddress;

      if (currentPrimary) {
        updatedAddress =
          await transaction.address.update({
            where: {
              id: currentPrimary.id,
            },
            data: {
              line1: input.streetAddress,
              line2: input.addressLine2 ?? null,
              city: input.city,
              stateRegion: input.state ?? null,
              postalCode: input.postalCode,
              countryCode: input.countryCode,
              isVerified: false,
              verifiedAt: null,
            },
          });
      } else {
        updatedAddress =
          await transaction.address.create({
            data: {
              userId,
              label: "Home",
              line1: input.streetAddress,
              line2: input.addressLine2 ?? null,
              city: input.city,
              stateRegion: input.state ?? null,
              postalCode: input.postalCode,
              countryCode: input.countryCode,
              isPrimary: true,
              isVerified: false,
            },
          });
      }

      await transaction.profileAuditLog.create({
        data: {
          userId,
          action:
            "ADDRESS_UPDATED",
          field: "residentialAddress",
          oldValue: JSON.stringify({
            streetAddress:
              existing.profile?.streetAddress,
            addressLine2:
              existing.profile?.addressLine2,
            city: existing.profile?.city,
            state: existing.profile?.state,
            postalCode:
              existing.profile?.postalCode,
            countryCode:
              existing.profile
                ?.residenceCountryCode,
          }),
          newValue: JSON.stringify(input),
          ipAddress: ipAddress ?? null,
          userAgent: userAgent ?? null,
          createdAt: now,
        },
      });

      return updatedAddress;
    },
  );

  return {
    success: true,
    address: serializePrimaryAddress(address)!,
    message: "Residential address updated successfully.",
  };
}

export async function changeProfilePassword({
  userId,
  input,
  currentSessionId,
  ipAddress,
  userAgent,
}: {
  userId: string;
  input: ChangeProfilePasswordInput;
  currentSessionId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<ChangeProfilePasswordResult> {
  const credentials =
    await getProfileCredentialsByUserId(userId);

  if (!credentials) {
    throw new ProfileError(
      "USER_NOT_FOUND",
      "The customer account was not found.",
      404,
    );
  }

  const currentPasswordMatches = await compare(
    input.currentPassword,
    credentials.passwordHash,
  );

  if (!currentPasswordMatches) {
    throw new ProfileError(
      "INVALID_CURRENT_PASSWORD",
      "The current password is incorrect.",
      401,
    );
  }

  if (
    input.newPassword !==
    input.confirmPassword
  ) {
    throw new ProfileError(
      "PASSWORD_MISMATCH",
      "The password confirmation does not match.",
      422,
    );
  }

  const reusesCurrentPassword = await compare(
    input.newPassword,
    credentials.passwordHash,
  );

  if (reusesCurrentPassword) {
    throw new ProfileError(
      "PASSWORD_REUSE_NOT_ALLOWED",
      "Choose a password different from your current password.",
      422,
    );
  }

  const passwordHash = await hash(
    input.newPassword,
    PASSWORD_HASH_ROUNDS,
  );
  const passwordChangedAt = new Date();

  const sessionsRevoked = await prisma.$transaction(
    async (transaction) => {
      await transaction.user.update({
        where: {
          id: userId,
        },
        data: {
          passwordHash,
          passwordChangedAt,
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });

      const revoked =
        await transaction.session.updateMany({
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
            revokedAt: passwordChangedAt,
            revokeReason: "PASSWORD_CHANGED",
          },
        });

      await transaction.profileAuditLog.create({
        data: {
          userId,
          action:
            "PASSWORD_CHANGED",
          field: "password",
          oldValue: null,
          newValue: null,
          ipAddress: ipAddress ?? null,
          userAgent: userAgent ?? null,
        },
      });

      return revoked.count;
    },
  );

  return {
    success: true,
    passwordChangedAt:
      passwordChangedAt.toISOString(),
    sessionsRevoked,
    message: "Password changed successfully.",
  };
}
