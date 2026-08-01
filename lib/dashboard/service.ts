import {
  getOrCreatePrimaryNoveraAccount,
} from "@/lib/banking/account-provisioning";
import {
  getDashboardAccounts,
  getDashboardCards,
  getDashboardPrimaryAccount,
  getDashboardRecentTransactions,
  getDashboardUnreadNotifications,
  getDashboardUser,
} from "@/lib/dashboard/queries";
import { serializeDashboardData } from "@/lib/dashboard/serializers";
import type {
  DashboardData,
  GetDashboardDataInput,
} from "@/lib/dashboard/types";
import {
  dashboardUserIdSchema,
  parseDashboardLimits,
} from "@/lib/dashboard/validation";

export class DashboardServiceError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(
    code: string,
    message: string,
    status = 400,
  ) {
    super(message);
    this.name = "DashboardServiceError";
    this.code = code;
    this.status = status;
  }
}

export async function getOrProvisionDashboardAccount({
  userId,
  ensurePrimaryAccount,
}: {
  userId: string;
  ensurePrimaryAccount: boolean;
}) {
  let primaryAccount =
    await getDashboardPrimaryAccount(userId);

  if (!primaryAccount && ensurePrimaryAccount) {
    await getOrCreatePrimaryNoveraAccount({
      userId,
      currency: "EUR",
      displayName: "Novera Main Account",
      requireVerifiedKyc: false,
    });

    primaryAccount =
      await getDashboardPrimaryAccount(userId);
  }

  return primaryAccount;
}

export async function getDashboardData(
  input: GetDashboardDataInput,
): Promise<DashboardData> {
  const userId = dashboardUserIdSchema.parse(
    input.userId,
  );

  const limits = parseDashboardLimits({
    transactionLimit: input.transactionLimit,
    accountLimit: input.accountLimit,
    cardLimit: input.cardLimit,
  });

  const user = await getDashboardUser(userId);

  if (!user) {
    throw new DashboardServiceError(
      "USER_NOT_FOUND",
      "The customer account was not found.",
      404,
    );
  }

  const primaryAccount =
    await getOrProvisionDashboardAccount({
      userId,
      ensurePrimaryAccount:
        input.ensurePrimaryAccount ?? true,
    });

  const [
    accounts,
    transactions,
    cards,
    unreadNotifications,
  ] = await Promise.all([
    getDashboardAccounts(
      userId,
      limits.accountLimit,
    ),
    getDashboardRecentTransactions(
      userId,
      limits.transactionLimit,
    ),
    getDashboardCards(
      userId,
      limits.cardLimit,
    ),
    getDashboardUnreadNotifications(userId),
  ]);

  return serializeDashboardData({
    user,
    primaryAccount,
    accounts,
    transactions,
    cards,
    unreadNotifications,
  });
}
