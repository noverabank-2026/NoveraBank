import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  listLoanApplicationDocuments,
} from "@/lib/loans/documents";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    loanId: string;
  }>;
};

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user = await requireKycUser();
    const { loanId } =
      await context.params;

    const loan =
      await prisma.loan.findFirst({
        where: {
          userId: user.id,
          OR: [
            { id: loanId },
            { publicId: loanId },
            { loanNumber: loanId },
          ],
        },
        select: {
          applicationId: true,
        },
      });

    if (!loan) {
      return createKycJsonResponse(
        {
          success: false,
          code: "LOAN_NOT_FOUND",
          message:
            "The loan was not found.",
        },
        404,
      );
    }

    const documents =
      await listLoanApplicationDocuments({
        userId: user.id,
        applicationId:
          loan.applicationId,
      });

    return createKycJsonResponse({
      success: true,
      documents: documents.map(
        (document) => ({
          id: document.id,
          applicationId:
            document.applicationId,
          type: document.type,
          storagePath:
            document.storagePath,
          fileName:
            document.fileName,
          mimeType:
            document.mimeType,
          status: document.status,
          rejectionReason:
            document.rejectionReason,
          createdAt:
            document.createdAt.toISOString(),
          updatedAt:
            document.updatedAt.toISOString(),
        }),
      ),
    });
  } catch (error: unknown) {
    console.error(
      "[LOAN_DETAIL_DOCUMENTS_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
