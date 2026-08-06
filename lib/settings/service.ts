import { Prisma } from "@prisma/client";

import {
  getSettingsCustomerProfile,
  getSettingsUser,
  updateSettingsCustomerPreferences,
} from "@/lib/settings/queries";
import {
  serializeSettingsPreferences,
  serializeSettingsProfile,
} from "@/lib/settings/serializers";
import {
  SettingsError,
} from "@/lib/settings/types";
import type {
  SettingsResponse,
  UpdateSettingsPreferencesInput,
  UpdateSettingsPreferencesResult,
} from "@/lib/settings/types";

export async function getCustomerSettings(
  userId: string,
): Promise<SettingsResponse> {
  const [user, customerProfile] = await Promise.all([
    getSettingsUser(userId),
    getSettingsCustomerProfile(userId),
  ]);

  if (!user) {
    throw new SettingsError(
      "USER_NOT_FOUND",
      "The customer account was not found.",
      404,
    );
  }

  if (!customerProfile) {
    throw new SettingsError(
      "PROFILE_NOT_FOUND",
      "The customer profile was not found.",
      404,
    );
  }

  return {
    success: true,
    settings: {
      profile: serializeSettingsProfile({
        ...user,
        avatarUrl: customerProfile.avatarUrl,
      }),
      preferences:
        serializeSettingsPreferences(customerProfile),
    },
  };
}

export async function updateCustomerSettingsPreferences({
  userId,
  input,
}: {
  userId: string;
  input: UpdateSettingsPreferencesInput;
}): Promise<UpdateSettingsPreferencesResult> {
  const user = await getSettingsUser(userId);

  if (!user) {
    throw new SettingsError(
      "USER_NOT_FOUND",
      "The customer account was not found.",
      404,
    );
  }

  try {
    const preferences =
      await updateSettingsCustomerPreferences({
        userId,
        preferredLanguage: input.preferredLanguage,
        timezone: input.timezone,
      });

    return {
      success: true,
      preferences:
        serializeSettingsPreferences(preferences),
      message:
        "Your preferences have been updated successfully.",
    };
  } catch (error) {
    if (
      error instanceof
        Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      throw new SettingsError(
        "PROFILE_NOT_FOUND",
        "The customer profile was not found.",
        404,
      );
    }

    throw new SettingsError(
      "SETTINGS_UPDATE_FAILED",
      "Your preferences could not be updated.",
      500,
    );
  }
}
