import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  listDepositMethods,
} from "@/lib/deposits/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(): Promise<Response> {
  try {
    await requireKycUser();

    const result =
      await listDepositMethods();

    return createKycJsonResponse({
      success: true,
      methods: result.methods,
    });
  } catch (error: unknown) {
    console.error(
      "[DEPOSIT_METHODS_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
