import { z } from "zod";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  createLoanDocument,
  listLoanApplicationDocuments,
} from "@/lib/loans/documents";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const documentSchema = z
  .object({
    applicationId:
      z.string().trim().min(1),
    type: z
      .string()
      .trim()
      .min(1)
      .max(80),
    storagePath: z
      .string()
      .trim()
      .min(1)
      .max(512),
    fileName: z
      .string()
      .trim()
      .max(255)
      .optional()
      .nullable(),
    mimeType: z
      .string()
      .trim()
      .max(100)
      .optional()
      .nullable(),
  })
  .strict();

function serializeDocument(
  document: Awaited<
    ReturnType<
      typeof createLoanDocument
    >
  >,
) {
  return {
    id: document.id,
    applicationId:
      document.applicationId,
    type: document.type,
    storagePath:
      document.storagePath,
    fileName: document.fileName,
    mimeType: document.mimeType,
    status: document.status,
    rejectionReason:
      document.rejectionReason,
    createdAt:
      document.createdAt.toISOString(),
    updatedAt:
      document.updatedAt.toISOString(),
  };
}

export async function GET(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const url = new URL(request.url);
    const applicationId =
      url.searchParams
        .get("applicationId")
        ?.trim();

    if (!applicationId) {
      return createKycJsonResponse(
        {
          success: false,
          code: "APPLICATION_ID_REQUIRED",
          message:
            "The application ID is required.",
        },
        422,
      );
    }

    const documents =
      await listLoanApplicationDocuments({
        userId: user.id,
        applicationId,
      });

    return createKycJsonResponse({
      success: true,
      documents:
        documents.map(
          serializeDocument,
        ),
    });
  } catch (error: unknown) {
    console.error(
      "[LOAN_DOCUMENTS_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}

export async function POST(
  request: Request,
): Promise<Response> {
  try {
    const user = await requireKycUser();

    const body = await request
      .json()
      .catch(() => null);

    if (body === null) {
      return createKycJsonResponse(
        {
          success: false,
          code: "INVALID_JSON",
          message:
            "The request body is not valid JSON.",
        },
        400,
      );
    }

    const parsed =
      documentSchema.safeParse(body);

    if (!parsed.success) {
      return createKycJsonResponse(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message:
            "Review the loan document details.",
          fieldErrors:
            parsed.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const document =
      await createLoanDocument({
        userId: user.id,
        ...parsed.data,
      });

    return createKycJsonResponse(
      {
        success: true,
        message:
          "The loan document was added successfully.",
        document:
          serializeDocument(document),
      },
      201,
    );
  } catch (error: unknown) {
    console.error(
      "[LOAN_DOCUMENTS_POST_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
