import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  SupportError,
} from "@/lib/support/types";
import {
  validateSupportUpload,
} from "@/lib/support/upload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function handleSupportRouteError(error: unknown): Response {
  if (error instanceof SupportError) {
    return createKycJsonResponse(
      {
        success: false,
        code: error.code,
        message: error.message,
        ...(error.fieldErrors
          ? { fieldErrors: error.fieldErrors }
          : {}),
      },
      error.status,
    );
  }

  return handleKycRouteError(error);
}

/**
 * POST /api/support/upload
 *
 * The current schema stores attachment metadata inside the
 * SupportMessage.attachments Json field, but no storage provider has
 * been configured in the supplied Support schema. The file is validated
 * and then rejected safely instead of pretending that it was stored.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    await requireKycUser();

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new SupportError(
        "INVALID_FILE",
        "Select a valid JPG, PNG or PDF file.",
        422,
      );
    }

    validateSupportUpload({
      name: file.name,
      type: file.type,
      size: file.size,
    });

    throw new SupportError(
      "SUPPORT_UNAVAILABLE",
      "Support attachment storage is not configured yet.",
      503,
    );
  } catch (error) {
    return handleSupportRouteError(error);
  }
}
