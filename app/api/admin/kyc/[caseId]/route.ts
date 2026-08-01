import { getAdminSession } from "@/lib/admin/get-admin-session";
import {
  getAdminKycCaseDetails,
} from "@/lib/admin/kyc/service";
import {
  AdminKycError,
} from "@/lib/admin/kyc/types";
import {
  adminKycCaseIdSchema,
} from "@/lib/admin/kyc/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    caseId: string;
  }>;
};

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, private",
    },
  });
}

async function requireAuthenticatedAdmin() {
  const authentication = await getAdminSession();

  if (!authentication.authenticated) {
    return {
      response: jsonResponse(
        {
          success: false,
          code: "ADMIN_AUTHENTICATION_REQUIRED",
          message: "Administrator authentication is required.",
        },
        401,
      ),
      admin: null,
    };
  }

  if (
    !authentication.session.permissions.includes(
      "ADMIN_DASHBOARD_VIEW",
    )
  ) {
    return {
      response: jsonResponse(
        {
          success: false,
          code: "ADMIN_PERMISSION_REQUIRED",
          message:
            "You do not have permission to review KYC cases.",
        },
        403,
      ),
      admin: null,
    };
  }

  return {
    response: null,
    admin: authentication.session.user,
  };
}

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const authentication =
      await requireAuthenticatedAdmin();

    if (authentication.response) {
      return authentication.response;
    }

    const params = await context.params;
    const parsedCaseId =
      adminKycCaseIdSchema.safeParse(
        params.caseId,
      );

    if (!parsedCaseId.success) {
      return jsonResponse(
        {
          success: false,
          code: "INVALID_KYC_CASE_ID",
          message:
            "The KYC case identifier is invalid.",
        },
        422,
      );
    }

    const kycCase =
      await getAdminKycCaseDetails(
        parsedCaseId.data,
      );

    return jsonResponse({
      success: true,
      case: kycCase,
    });
  } catch (error) {
    if (error instanceof AdminKycError) {
      return jsonResponse(
        {
          success: false,
          code: error.code,
          message: error.message,
        },
        error.status,
      );
    }

    console.error(
      "[ADMIN_KYC_DETAILS_ROUTE_ERROR]",
      error,
    );

    return jsonResponse(
      {
        success: false,
        code: "ADMIN_KYC_INTERNAL_ERROR",
        message:
          "The KYC case could not be loaded.",
      },
      500,
    );
  }
}
