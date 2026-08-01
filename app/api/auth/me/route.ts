import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { mapKycStatus } from "@/lib/kyc/service";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
 * GET — CURRENT AUTHENTICATED CUSTOMER
 * ======================================================= */

export async function GET(): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const user =
      await prisma.user.findUnique({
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
              id: true,
              status: true,
              submittedAt: true,
              reviewedAt: true,
              verifiedAt: true,
              rejectionReason: true,
            },
          },
        },
      });

    if (!user) {
      return createKycJsonResponse(
        {
          success: false,
          code: "USER_NOT_FOUND",
          message:
            "The customer account was not found.",
        },
        404,
      );
    }

    const {
      kycCase,
      ...customer
    } = user;

    const kycStatus = kycCase
      ? mapKycStatus(kycCase.status)
      : "NOT_STARTED";

    return createKycJsonResponse(
      {
        success: true,

        user: {
          ...customer,
          kycStatus,

          kyc: {
            caseId:
              kycCase?.id ?? null,

            status: kycStatus,

            submittedAt:
              kycCase?.submittedAt ??
              null,

            reviewedAt:
              kycCase?.reviewedAt ??
              null,

            verifiedAt:
              kycCase?.verifiedAt ??
              null,

            rejectionReason:
              kycCase?.rejectionReason ??
              null,
          },
        },
      },
      200,
    );
  } catch (error: unknown) {
    console.error(
      "[AUTH_ME_ROUTE_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
            message: error.message,
            stack:
              process.env.NODE_ENV ===
              "development"
                ? error.stack
                : undefined,
          }
        : error,
    );

    return handleKycRouteError(
      error,
    );
  }
}