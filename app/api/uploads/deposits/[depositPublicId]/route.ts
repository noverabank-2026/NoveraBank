import {
  DepositLifecycleStatus,
} from "@/lib/deposits/enums";
import {
  getDepositById,
} from "@/lib/deposits/queries";
import {
  parseDepositMetadata,
} from "@/lib/deposits/serializers";
import {
  DepositStorageError,
  uploadPrivateDepositProof,
} from "@/lib/deposits/storage";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    depositPublicId: string;
  }>;
};

const BLOCKED_UPLOAD_STATUSES =
  new Set<DepositLifecycleStatus>([
    DepositLifecycleStatus.PROOF_SUBMITTED,
    DepositLifecycleStatus.UNDER_REVIEW,
    DepositLifecycleStatus.PAYMENT_DETECTED,
    DepositLifecycleStatus.CONFIRMED,
    DepositLifecycleStatus.CREDITED,
    DepositLifecycleStatus.REJECTED,
    DepositLifecycleStatus.EXPIRED,
    DepositLifecycleStatus.CANCELLED,
  ]);

function isFileValue(
  value:
    | FormDataEntryValue
    | null,
): value is File {
  return (
    value instanceof File
  );
}

export async function POST(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user =
      await requireKycUser();

    const {
      depositPublicId,
    } =
      await context.params;

    const normalizedDepositId =
      depositPublicId.trim();

    if (!normalizedDepositId) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "DEPOSIT_ID_REQUIRED",

          message:
            "The deposit ID is required.",
        },
        422,
      );
    }

    const deposit =
      await getDepositById({
        userId:
          user.id,

        depositId:
          normalizedDepositId,
      });

    if (!deposit) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "DEPOSIT_NOT_FOUND",

          message:
            "The deposit request was not found.",
        },
        404,
      );
    }

    const metadata =
      parseDepositMetadata(
        deposit.metadata,
      );

    if (
      BLOCKED_UPLOAD_STATUSES.has(
        metadata.lifecycleStatus,
      )
    ) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "DEPOSIT_PROOF_UPLOAD_NOT_ALLOWED",

          message:
            "A payment proof can no longer be uploaded for this deposit request.",
        },
        409,
      );
    }

    const expiresAt =
      new Date(
        metadata.expiresAt,
      );

    if (
      Number.isNaN(
        expiresAt.getTime(),
      ) ||
      expiresAt.getTime() <=
        Date.now()
    ) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "DEPOSIT_EXPIRED",

          message:
            "This deposit request has expired.",
        },
        410,
      );
    }

    let formData:
      FormData;

    try {
      formData =
        await request.formData();
    } catch {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "INVALID_MULTIPART_FORM",

          message:
            "The payment proof upload request is invalid.",
        },
        400,
      );
    }

    const fileValue =
      formData.get("file");

    if (
      !isFileValue(
        fileValue,
      )
    ) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "PAYMENT_PROOF_REQUIRED",

          message:
            "Select a payment proof file.",
        },
        422,
      );
    }

    const upload =
      await uploadPrivateDepositProof({
        userId:
          user.id,

        depositPublicId:
          deposit.publicId,

        file:
          fileValue,
      });

    return createKycJsonResponse(
      {
        success: true,

        message:
          "The payment proof file was uploaded successfully.",

        storagePath:
          upload.path,

        fileName:
          upload.fileName,

        mimeType:
          upload.mimeType,

        fileSizeBytes:
          upload.fileSizeBytes,

        checksum:
          upload.checksum,
      },
      201,
    );
  } catch (error: unknown) {
    if (
      error instanceof
      DepositStorageError
    ) {
      console.error(
        "[DEPOSIT_PROOF_UPLOAD_STORAGE_ERROR]",
        {
          code:
            error.code,

          status:
            error.status,

          message:
            error.message,
        },
      );

      return createKycJsonResponse(
        {
          success: false,

          code:
            error.code,

          message:
            error.message,
        },
        error.status,
      );
    }

    console.error(
      "[DEPOSIT_PROOF_UPLOAD_POST_ERROR]",
      error instanceof Error
        ? {
            name:
              error.name,

            message:
              error.message,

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