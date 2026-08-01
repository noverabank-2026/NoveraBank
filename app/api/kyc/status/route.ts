import {
  createKycJsonResponse,
  handleKycRouteError,
  KycApiError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getKycStatus,
} from "@/lib/kyc/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/* =========================================================
 * TYPES
 * ======================================================= */

type UnknownRecord =
  Record<string, unknown>;

type NormalizedKycStatus = {
  status: string;
  currentStep: string;
  isSubmitted: boolean;
  isVerified: boolean;
  isRejected: boolean;
  canEdit: boolean;
  hasPersonalInformation: boolean;
  hasIdentityDocument: boolean;
  hasSelfie: boolean;
  submittedAt: string | null;
  verifiedAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  nextRoute: string;
  [key: string]: unknown;
};

/* =========================================================
 * HELPERS
 * ======================================================= */

function isRecord(
  value: unknown,
): value is UnknownRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function readString(
  source: UnknownRecord,
  key: string,
): string | null {
  const value = source[key];

  return typeof value === "string"
    ? value
    : null;
}

function readBoolean(
  source: UnknownRecord,
  key: string,
  fallback = false,
): boolean {
  const value = source[key];

  return typeof value === "boolean"
    ? value
    : fallback;
}

function readDateString(
  source: UnknownRecord,
  key: string,
): string | null {
  const value = source[key];

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (
    typeof value === "string" &&
    value.trim()
  ) {
    return value;
  }

  return null;
}

function getCurrentStep({
  status,
  hasPersonalInformation,
  hasIdentityDocument,
  hasSelfie,
}: {
  status: string;
  hasPersonalInformation: boolean;
  hasIdentityDocument: boolean;
  hasSelfie: boolean;
}): string {
  if (
    status === "VERIFIED" ||
    status === "APPROVED"
  ) {
    return "VERIFIED";
  }

  if (
    status === "PENDING_REVIEW" ||
    status === "MANUAL_REVIEW" ||
    status === "SUBMITTED"
  ) {
    return "PENDING";
  }

  if (status === "REJECTED") {
    return "REJECTED";
  }

  if (!hasPersonalInformation) {
    return "PERSONAL_INFORMATION";
  }

  if (!hasIdentityDocument) {
    return "DOCUMENTS";
  }

  if (!hasSelfie) {
    return "SELFIE";
  }

  return "REVIEW";
}

function getNextRoute({
  status,
  currentStep,
}: {
  status: string;
  currentStep: string;
}): string {
  if (
    status === "VERIFIED" ||
    status === "APPROVED"
  ) {
    return "/kyc/verified";
  }

  if (
    status === "PENDING_REVIEW" ||
    status === "MANUAL_REVIEW" ||
    status === "SUBMITTED"
  ) {
    return "/kyc/pending";
  }

  if (
    currentStep ===
    "PERSONAL_INFORMATION"
  ) {
    return "/kyc/personal-information";
  }

  if (currentStep === "DOCUMENTS") {
    return "/kyc/documents";
  }

  if (currentStep === "SELFIE") {
    return "/kyc/selfie";
  }

  return "/kyc/review";
}

function normalizeKycStatus(
  value: unknown,
): NormalizedKycStatus {
  if (!isRecord(value)) {
    throw new KycApiError({
      status: 500,
      code:
        "INVALID_KYC_STATUS_RESPONSE",
      message:
        "The KYC status service returned an invalid response.",
    });
  }

  const status =
    readString(value, "status") ??
    readString(value, "kycStatus") ??
    "NOT_STARTED";

  const hasPersonalInformation =
    readBoolean(
      value,
      "hasPersonalInformation",
      readBoolean(
        value,
        "personalInformationCompleted",
      ),
    );

  const hasIdentityDocument =
    readBoolean(
      value,
      "hasIdentityDocument",
      readBoolean(
        value,
        "documentUploaded",
      ),
    );

  const hasSelfie =
    readBoolean(
      value,
      "hasSelfie",
      readBoolean(
        value,
        "selfieUploaded",
      ),
    );

  const currentStep =
    readString(value, "currentStep") ??
    getCurrentStep({
      status,
      hasPersonalInformation,
      hasIdentityDocument,
      hasSelfie,
    });

  const isSubmitted =
    readBoolean(
      value,
      "isSubmitted",
      [
        "SUBMITTED",
        "PENDING_REVIEW",
        "MANUAL_REVIEW",
        "VERIFIED",
        "APPROVED",
        "REJECTED",
      ].includes(status),
    );

  const isVerified =
    readBoolean(
      value,
      "isVerified",
      status === "VERIFIED" ||
        status === "APPROVED",
    );

  const isRejected =
    readBoolean(
      value,
      "isRejected",
      status === "REJECTED",
    );

  const canEdit =
    readBoolean(
      value,
      "canEdit",
      ![
        "SUBMITTED",
        "PENDING_REVIEW",
        "MANUAL_REVIEW",
        "VERIFIED",
        "APPROVED",
      ].includes(status),
    );

  return {
    ...value,

    status,
    currentStep,
    isSubmitted,
    isVerified,
    isRejected,
    canEdit,

    hasPersonalInformation,
    hasIdentityDocument,
    hasSelfie,

    submittedAt:
      readDateString(
        value,
        "submittedAt",
      ),

    verifiedAt:
      readDateString(
        value,
        "verifiedAt",
      ),

    rejectedAt:
      readDateString(
        value,
        "rejectedAt",
      ),

    rejectionReason:
      readString(
        value,
        "rejectionReason",
      ),

    nextRoute:
      readString(
        value,
        "nextRoute",
      ) ??
      getNextRoute({
        status,
        currentStep,
      }),
  };
}

/* =========================================================
 * GET — CURRENT KYC STATUS
 * ======================================================= */

export async function GET(): Promise<Response> {
  try {
    const user =
      await requireKycUser();

    if (!user?.id) {
      throw new KycApiError({
        status: 401,
        code:
          "AUTHENTICATION_REQUIRED",
        message:
          "Authentication is required to read the KYC status.",
      });
    }

    const rawStatus =
      await getKycStatus(
        user.id,
      );

    const status =
      normalizeKycStatus(
        rawStatus,
      );

    return createKycJsonResponse(
      {
        success: true,
        message:
          "KYC status retrieved successfully.",
        ...status,

        data: {
          ...status,
        },
      },
      200,
    );
  } catch (error: unknown) {
    console.error(
      "[KYC_STATUS_ROUTE_ERROR]",
      error instanceof Error
        ? {
            name: error.name,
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