import { getAdminSession } from "@/lib/admin/get-admin-session";
import {
  approveKycCase,
} from "@/lib/admin/kyc/service";
import {
  AdminKycError,
} from "@/lib/admin/kyc/types";
import {
  adminKycCaseIdSchema,
  approveKycSchema,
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
            "You do not have permission to approve KYC cases.",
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

async function readJsonBody(
  request: Request,
): Promise<unknown> {
  const contentType =
    request.headers.get("content-type") ?? "";

  if (
    !contentType
      .toLowerCase()
      .includes("application/json")
  ) {
    return {};
  }

  const rawBody = await request.text();

  if (!rawBody.trim()) {
    return {};
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    return null;
  }
}

export async function POST(
  request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const authentication =
      await requireAuthenticatedAdmin();

    if (
      authentication.response ||
      !authentication.admin
    ) {
      return (
        authentication.response ??
        jsonResponse(
          {
            success: false,
            code: "ADMIN_AUTHENTICATION_REQUIRED",
            message:
              "Administrator authentication is required.",
          },
          401,
        )
      );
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

    const rawBody = await readJsonBody(request);

    if (rawBody === null) {
      return jsonResponse(
        {
          success: false,
          code: "INVALID_JSON",
          message:
            "The request body is not valid JSON.",
        },
        400,
      );
    }

    const parsedBody =
      approveKycSchema.safeParse(rawBody);

    if (!parsedBody.success) {
      return jsonResponse(
        {
          success: false,
          code: "INVALID_APPROVAL_REQUEST",
          message:
            "The KYC approval information is invalid.",
          fieldErrors:
            parsedBody.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const result = await approveKycCase({
      adminId: authentication.admin.id,
      caseId: parsedCaseId.data,
      reviewNote:
        parsedBody.data.reviewNote ?? null,
    });

    return jsonResponse(result);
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
      "[ADMIN_KYC_APPROVE_ROUTE_ERROR]",
      error,
    );

    return jsonResponse(
      {
        success: false,
        code: "ADMIN_KYC_INTERNAL_ERROR",
        message:
          "The KYC case could not be approved.",
      },
      500,
    );
  }
}
