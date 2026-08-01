import {
  KycDocumentType,
} from "@prisma/client";

import {
  createKycJsonResponse,
  handleKycRouteError,
  KycApiError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getOrCreateKycCase,
  uploadSelfie,
} from "@/lib/kyc/service";
import {
  deletePrivateKycFile,
  KycStorageError,
} from "@/lib/kyc/storage";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new KycApiError({
        status: 400,
        code: "SELFIE_REQUIRED",
        message: "A selfie image is required.",
      });
    }

    try {
      const selfie = await uploadSelfie({
        userId: user.id,
        file,
      });

      return createKycJsonResponse(
        {
          success: true,
          message: "Selfie uploaded successfully.",
          selfie,
        },
        201,
      );
    } catch (error) {
      if (error instanceof KycStorageError) {
        throw new KycApiError({
          status: error.status,
          code: error.code,
          message: error.message,
        });
      }

      if (
        error instanceof Error &&
        error.message.includes(
          "can no longer be edited",
        )
      ) {
        throw new KycApiError({
          status: 409,
          code: "KYC_CASE_LOCKED",
          message: error.message,
        });
      }

      throw error;
    }
  } catch (error) {
    return handleKycRouteError(error);
  }
}

export async function DELETE(): Promise<Response> {
  try {
    const user = await requireKycUser();
    const kycCase = await getOrCreateKycCase(user.id);

    if (
      kycCase.status === "PENDING_REVIEW" ||
      kycCase.status === "MANUAL_REVIEW" ||
      kycCase.status === "VERIFIED"
    ) {
      throw new KycApiError({
        status: 409,
        code: "KYC_CASE_LOCKED",
        message:
          "This verification application can no longer be edited.",
      });
    }

    const selfies = await prisma.kycDocument.findMany({
      where: {
        kycCaseId: kycCase.id,
        type: KycDocumentType.SELFIE,
      },
      select: {
        id: true,
        storagePath: true,
      },
    });

    if (selfies.length > 0) {
      await prisma.kycDocument.deleteMany({
        where: {
          id: {
            in: selfies.map((selfie) => selfie.id),
          },
        },
      });

      await Promise.allSettled(
        selfies.map((selfie) =>
          deletePrivateKycFile(selfie.storagePath),
        ),
      );
    }

    return createKycJsonResponse({
      success: true,
      message: "Selfie removed successfully.",
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
