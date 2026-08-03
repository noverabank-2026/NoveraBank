import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  listCustomerLoans,
} from "@/lib/loans/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();

    const result =
      await listCustomerLoans({
        userId: user.id,
      });

    return createKycJsonResponse({
      success: true,
      ...result,
    });
  } catch (error: unknown) {
    console.error(
      "[LOANS_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
