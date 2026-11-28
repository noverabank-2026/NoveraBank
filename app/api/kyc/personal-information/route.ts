import {
  createKycJsonResponse,
  handleKycRouteError,
  KycApiError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  getKycReview,
  savePersonalInformation,
} from "@/lib/kyc/service";
import {
  formatZodFieldErrors,
  kycPersonalInformationSchema,
} from "@/lib/kyc/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function normalizeBody(body: unknown): UnknownRecord {
  if (!isRecord(body)) {
    return {};
  }

  return {
    firstName: body.firstName,
    middleName: body.middleName ?? null,
    lastName: body.lastName,
    dateOfBirth: body.dateOfBirth,

    nationalityCode:
      body.nationalityCode ??
      body.nationality,

    residenceCountryCode:
      body.residenceCountryCode ??
      body.countryOfResidence,

    phone: body.phone ?? null,

    addressLine1:
      body.addressLine1 ??
      body.address,

    addressLine2:
      body.addressLine2 ?? null,

    city: body.city,

    stateRegion:
      body.stateRegion ??
      body.state ??
      body.region ??
      null,

    postalCode: body.postalCode,

    countryCode:
      body.countryCode ??
      body.residenceCountryCode ??
      body.countryOfResidence,
  };
}

export async function GET(): Promise<Response> {
  try {
    const user = await requireKycUser();
    const review = await getKycReview(user.id);

    return createKycJsonResponse({
      success: true,
      personalInformation: review.personalInformation,
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}

async function handleSave(request: Request): Promise<Response> {
  try {
    const user = await requireKycUser();

    let rawBody: unknown;

    try {
      rawBody = await request.json();
    } catch {
      throw new KycApiError({
        status: 400,
        code: "INVALID_JSON",
        message: "The request contains invalid JSON.",
      });
    }

    const normalizedBody = normalizeBody(rawBody);
    if (!isRecord(rawBody) || !("phone" in rawBody)) {
      normalizedBody.phone = user.phone;
    }
    const validation = kycPersonalInformationSchema.safeParse(normalizedBody);

    if (!validation.success) {
      throw new KycApiError({
        status: 422,
        code: "VALIDATION_ERROR",
        message:
          "Please correct the highlighted personal information fields.",
        details: {
          fieldErrors: formatZodFieldErrors(validation.error),
        },
      });
    }

    try {
      await savePersonalInformation(user.id, validation.data);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes("at least 18 years old")) {
          throw new KycApiError({
            status: 422,
            code: "MINIMUM_AGE_REQUIRED",
            message: error.message,
          });
        }

        if (
          error.message.includes(
            "can no longer be edited",
          )
        ) {
          throw new KycApiError({
            status: 409,
            code: "KYC_CASE_LOCKED",
            message: error.message,
          });
        }
      }

      throw error;
    }

    return createKycJsonResponse({
      success: true,
      message: "Personal information saved successfully.",
      redirectTo: "/kyc/documents",
    });
  } catch (error) {
    return handleKycRouteError(error);
  }
}

export async function PUT(request: Request): Promise<Response> {
  return handleSave(request);
}

export async function POST(request: Request): Promise<Response> {
  return handleSave(request);
}
