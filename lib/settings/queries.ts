import { prisma } from "@/lib/prisma";

export function getSettingsUser(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      publicId: true,
      firstName: true,
      middleName: true,
      lastName: true,
      email: true,
      status: true,
      emailVerifiedAt: true,
      phoneVerifiedAt: true,
    },
  });
}

export function getSettingsCustomerProfile(userId: string) {
  return prisma.customerProfile.findUnique({
    where: { userId },
    select: {
      avatarUrl: true,
      preferredLanguage: true,
      timezone: true,
    },
  });
}

export function updateSettingsCustomerPreferences({
  userId,
  preferredLanguage,
  timezone,
}: {
  userId: string;
  preferredLanguage: string;
  timezone: string;
}) {
  return prisma.customerProfile.update({
    where: { userId },
    data: {
      preferredLanguage,
      timezone,
    },
    select: {
      preferredLanguage: true,
      timezone: true,
    },
  });
}
