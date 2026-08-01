import { getAdminSession } from "@/lib/admin/get-admin-session";
import {
  requestMoreKycInformation,
} from "@/lib/admin/kyc/service";
import {
  AdminKycError,
} from "@/lib/admin/kyc/types";
import {
  adminKycCaseIdSchema,
  requestKycInformationSchema,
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
            "You do not have permission to request additional KYC information.",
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
  try {
    return (await request.json()) as unknown;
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
      requestKycInformationSchema.safeParse(
        rawBody,
      );

    if (!parsedBody.success) {
      return jsonResponse(
        {
          success: false,
          code:
            "INVALID_INFORMATION_REQUEST",
          message:
            "The additional information request is invalid.",
          fieldErrors:
            parsedBody.error.flatten().fieldErrors,
        },
        422,
      );
    }

    const result =
      await requestMoreKycInformation({
        adminId: authentication.admin.id,
        caseId: parsedCaseId.data,
        message: parsedBody.data.message,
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
      "[ADMIN_KYC_REQUEST_INFORMATION_ROUTE_ERROR]",
      error,
    );

    return jsonResponse(
      {
        success: false,
        code: "ADMIN_KYC_INTERNAL_ERROR",
        message:
          "The additional information request could not be sent.",
      },
      500,
    );
  }
}
