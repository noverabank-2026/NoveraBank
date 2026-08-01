import { getAdminSession } from "@/lib/admin/get-admin-session";
import {
  listAdminKycCases,
} from "@/lib/admin/kyc/service";
import {
  AdminKycError,
} from "@/lib/admin/kyc/types";
import {
  adminKycListQuerySchema,
} from "@/lib/admin/kyc/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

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
            "You do not have permission to access KYC administration.",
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
  request: Request,
): Promise<Response> {
  try {
    const authentication =
      await requireAuthenticatedAdmin();

    if (authentication.response) {
      return authentication.response;
    }

    const url = new URL(request.url);

    const parsedQuery =
      adminKycListQuerySchema.safeParse({
        search:
          url.searchParams.get("search") ??
          undefined,
        status:
          url.searchParams.get("status") ??
          undefined,
        page:
          url.searchParams.get("page") ??
          undefined,
        pageSize:
          url.searchParams.get("pageSize") ??
          undefined,
      });

    if (!parsedQuery.success) {
      return jsonResponse(
        {
          success: false,
          code: "INVALID_KYC_LIST_QUERY",
          message:
            "The KYC list filters are invalid.",
          fieldErrors:
            parsedQuery.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const result = await listAdminKycCases(
      parsedQuery.data,
    );

    return jsonResponse({
      success: true,
      ...result,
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
      "[ADMIN_KYC_LIST_ROUTE_ERROR]",
      error,
    );

    return jsonResponse(
      {
        success: false,
        code: "ADMIN_KYC_INTERNAL_ERROR",
        message:
          "The KYC review queue could not be loaded.",
      },
      500,
    );
  }
}
