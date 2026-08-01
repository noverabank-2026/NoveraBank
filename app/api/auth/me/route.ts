import {
  createKycJsonResponse,
  handleKycRouteError,
  mapKycStatusForClient,
  requireKycUser,
} from "@/lib/kyc/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(): Promise<Response> {
  try {
    const authenticatedUser = await requireKycUser();

    const user = await prisma.user.findUnique({
      where: {
        id: authenticatedUser.id,
      },
      select: {
        id: true,
        publicId: true,
        firstName: true,
        middleName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        countryCode: true,
        preferredLanguage: true,
        timezone: true,
        emailVerifiedAt: true,
        twoFactorEnabled: true,
        kycCase: {
          select: {
            status: true,
          },
        },
      },
    });

    if (!user) {
      return createKycJsonResponse(
        {
          success: false,
          code: "USER_NOT_FOUND",
          message: "The customer account was not found.",
        },
        404,
      );
    }

    return createKycJsonResponse({
      success: true,
      user: {
        ...user,
        kycStatus: user.kycCase
          ? mapKycStatusForClient(user.kycCase.status)
          : "NOT_STARTED",
        kycCase: undefined,
      },
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
