import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  businessLoanProduct,
} from "@/lib/loans/products/business";
import {
  carLoanProduct,
} from "@/lib/loans/products/car";
import {
  homeLoanProduct,
} from "@/lib/loans/products/home";
import {
  personalLoanProduct,
} from "@/lib/loans/products/personal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(): Promise<Response> {
  try {
    await requireKycUser();

    const products = [
      personalLoanProduct,
      homeLoanProduct,
      carLoanProduct,
      businessLoanProduct,
    ]
      .filter((product) => product.enabled)
      .sort(
        (left, right) =>
          left.displayOrder -
          right.displayOrder,
      );

    return createKycJsonResponse({
      success: true,
      products,
    });
  } catch (error: unknown) {
    console.error(
      "[LOAN_PRODUCTS_GET_ERROR]",
      error,
    );

    return handleKycRouteError(error);
  }
}
