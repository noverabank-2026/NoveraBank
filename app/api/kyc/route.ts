import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import { getKycReview } from "@/lib/kyc/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();
    const data = await getKycReview(user.id);

    return createKycJsonResponse({
      success: true,
      data,
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}
