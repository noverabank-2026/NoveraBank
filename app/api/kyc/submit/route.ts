import {
  KycDocumentType,
  KycStatus,
  UserStatus,
} from "@prisma/client";

import {
  createKycJsonResponse,
  handleKycRouteError,
  KycApiError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getOrCreateKycCase,
} from "@/lib/kyc/service";
import {
  formatZodFieldErrors,
  kycSubmitSchema,
} from "@/lib/kyc/validation";
import {
  sendKycSubmittedEmail,
} from "@/lib/mail/kyc";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const kycCase = await getOrCreateKycCase(user.id);

    if (
      kycCase.status === KycStatus.PENDING_REVIEW ||
      kycCase.status === KycStatus.MANUAL_REVIEW
    ) {
      return createKycJsonResponse({
        success: true,
        message: "Your verification is already under review.",
        application: {
          id: kycCase.id,
          status: "SUBMITTED",
          submittedAt: kycCase.submittedAt,
        },
        redirectTo: "/kyc/pending",
      });
    }

    if (kycCase.status === KycStatus.VERIFIED) {
      throw new KycApiError({
        status: 409,
        code: "ALREADY_VERIFIED",
        message: "Your identity has already been verified.",
      });
    }

    let rawBody: unknown;

    try {
      rawBody = await request.json();
    } catch {
      throw new KycApiError({
        status: 400,
        code: "INVALID_JSON",
        message: "The request contains invalid JSON.",
      });
    }

    const validation = kycSubmitSchema.safeParse(rawBody);

    if (!validation.success) {
      throw new KycApiError({
        status: 422,
        code: "CONFIRMATION_REQUIRED",
        message:
          "Confirm that your information is complete and accurate.",
        details: {
          fieldErrors: formatZodFieldErrors(validation.error),
        },
      });
    }

    const completeUser = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      include: {
        profile: true,
        addresses: {
          where: {
            isPrimary: true,
          },
          take: 1,
        },
      },
    });

    if (!completeUser) {
      throw new KycApiError({
        status: 404,
        code: "USER_NOT_FOUND",
        message: "The customer account was not found.",
      });
    }

    if (!completeUser.profile || completeUser.addresses.length === 0) {
      throw new KycApiError({
        status: 422,
        code: "PERSONAL_INFORMATION_INCOMPLETE",
        message:
          "Complete your personal information before submitting.",
        details: {
          missingSteps: ["personalInformation"],
        },
      });
    }

    const identityDocument = kycCase.documents.find(
      (document) =>
        document.type === KycDocumentType.PASSPORT ||
        document.type === KycDocumentType.NATIONAL_ID ||
        document.type === KycDocumentType.DRIVING_LICENSE ||
        document.type === KycDocumentType.RESIDENCE_PERMIT,
    );

    const selfie = kycCase.documents.find(
      (document) =>
        document.type === KycDocumentType.SELFIE,
    );

    const missingSteps: string[] = [];

    if (!identityDocument) {
      missingSteps.push("document");
    }

    if (!selfie) {
      missingSteps.push("selfie");
    }

    if (missingSteps.length > 0) {
      throw new KycApiError({
        status: 422,
        code: "KYC_APPLICATION_INCOMPLETE",
        message:
          "Complete all verification steps before submitting.",
        details: {
          missingSteps,
        },
      });
    }

    const submittedAt = new Date();

    const submittedCase = await prisma.$transaction(
      async (transaction) => {
        const updatedCase = await transaction.kycCase.update({
          where: {
            id: kycCase.id,
          },
          data: {
            status: KycStatus.PENDING_REVIEW,
            submittedAt,
            reviewedAt: null,
            verifiedAt: null,
            rejectionCode: null,
            rejectionReason: null,
            reviewNotes: null,
          },
          select: {
            id: true,
            status: true,
            submittedAt: true,
          },
        });

        if (completeUser.status !== UserStatus.ACTIVE) {
          await transaction.user.update({
            where: {
              id: user.id,
            },
            data: {
              status: UserStatus.PENDING_KYC,
            },
          });
        }

        return updatedCase;
      },
    );

    void sendKycSubmittedEmail({
      email: user.email,
      firstName: user.firstName,
      reference: submittedCase.id,
    }).catch((error) => {
      console.error("[KYC_SUBMITTED_EMAIL_ERROR]", error);
    });

    return createKycJsonResponse({
      success: true,
      message:
        "Your identity verification has been submitted successfully.",
      application: {
        id: submittedCase.id,
        status: "SUBMITTED",
        submittedAt: submittedCase.submittedAt,
      },
      redirectTo: "/kyc/pending",
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
