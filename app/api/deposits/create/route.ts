import {
  notifyDepositCreated,
} from "@/lib/deposits/notifications";
import {
  assessDepositSecurity,
} from "@/lib/deposits/security";
import {
  createDeposit,
} from "@/lib/deposits/service";
import {
  createDepositSchema,
} from "@/lib/deposits/validation";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type JsonRecord = Record<
  string,
  unknown
>;

type DepositCreateStage =
  | "AUTHENTICATING_USER"
  | "USER_AUTHENTICATED"
  | "READING_BODY"
  | "BODY_READ"
  | "VALIDATING_BODY"
  | "BODY_VALIDATED"
  | "ASSESSING_SECURITY"
  | "SECURITY_ASSESSED"
  | "CREATING_DEPOSIT"
  | "DEPOSIT_CREATED"
  | "SENDING_NOTIFICATION"
  | "NOTIFICATION_SENT"
  | "COMPLETED";

async function readJsonBody(
  request: Request,
): Promise<JsonRecord | null> {
  try {
    const body =
      (await request.json()) as unknown;

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return null;
    }

    return body as JsonRecord;
  } catch {
    return null;
  }
}

function logDepositCreateStage(
  stage: DepositCreateStage,
  details?: Record<
    string,
    unknown
  >,
): void {
  console.log(
    "[DEPOSIT_CREATE_STAGE]",
    {
      stage,
      ...details,
    },
  );
}

function logDepositCreateError({
  error,
  stage,
  userId,
  accountId,
  method,
  amount,
}: {
  error: unknown;
  stage: DepositCreateStage;
  userId?: string;
  accountId?: string;
  method?: string;
  amount?: number;
}): void {
  console.error(
    "[DEPOSIT_CREATE_POST_ERROR]",
    {
      stage,

      userId:
        userId ?? null,

      accountId:
        accountId ?? null,

      method:
        method ?? null,

      amount:
        amount ?? null,

      error:
        error instanceof Error
          ? {
              name:
                error.name,

              message:
                error.message,

              stack:
                process.env.NODE_ENV ===
                "development"
                  ? error.stack
                  : undefined,
            }
          : error,
    },
  );
}

function logNotificationError({
  error,
  userId,
  depositId,
}: {
  error: unknown;
  userId: string;
  depositId: string;
}): void {
  console.error(
    "[DEPOSIT_CREATED_NOTIFICATION_ERROR]",
    {
      userId,
      depositId,

      error:
        error instanceof Error
          ? {
              name:
                error.name,

              message:
                error.message,

              stack:
                process.env.NODE_ENV ===
                "development"
                  ? error.stack
                  : undefined,
            }
          : error,
    },
  );
}

export async function POST(
  request: Request,
): Promise<Response> {
  let currentStage:
    DepositCreateStage =
      "AUTHENTICATING_USER";

  let authenticatedUserId:
    | string
    | undefined;

  let requestedAccountId:
    | string
    | undefined;

  let requestedMethod:
    | string
    | undefined;

  let requestedAmount:
    | number
    | undefined;

  try {
    logDepositCreateStage(
      currentStage,
    );

    const user =
      await requireKycUser();

    authenticatedUserId =
      user.id;

    currentStage =
      "USER_AUTHENTICATED";

    logDepositCreateStage(
      currentStage,
      {
        userId:
          authenticatedUserId,
      },
    );

    currentStage =
      "READING_BODY";

    logDepositCreateStage(
      currentStage,
    );

    const body =
      await readJsonBody(
        request,
      );

    if (!body) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "INVALID_JSON",

          message:
            "The request body must be a valid JSON object.",
        },
        400,
      );
    }

    currentStage =
      "BODY_READ";

    logDepositCreateStage(
      currentStage,
      {
        keys:
          Object.keys(body),
      },
    );

    currentStage =
      "VALIDATING_BODY";

    logDepositCreateStage(
      currentStage,
    );

    const parsed =
      createDepositSchema.safeParse(
        body,
      );

    if (!parsed.success) {
      console.warn(
        "[DEPOSIT_CREATE_VALIDATION_ERROR]",
        {
          userId:
            authenticatedUserId ??
            null,

          fieldErrors:
            parsed.error
              .flatten()
              .fieldErrors,
        },
      );

      return createKycJsonResponse(
        {
          success: false,

          code:
            "VALIDATION_ERROR",

          message:
            "Review the deposit details.",

          fieldErrors:
            parsed.error
              .flatten()
              .fieldErrors,
        },
        422,
      );
    }

    requestedAccountId =
      parsed.data.accountId;

    requestedMethod =
      parsed.data.method;

    requestedAmount =
      parsed.data.amount;

    currentStage =
      "BODY_VALIDATED";

    logDepositCreateStage(
      currentStage,
      {
        userId:
          authenticatedUserId,

        accountId:
          requestedAccountId,

        method:
          requestedMethod,

        amount:
          requestedAmount,
      },
    );

    currentStage =
      "ASSESSING_SECURITY";

    logDepositCreateStage(
      currentStage,
      {
        userId:
          authenticatedUserId,

        accountId:
          requestedAccountId,
      },
    );

    const security =
      await assessDepositSecurity({
        userId:
          user.id,

        accountId:
          parsed.data.accountId,
      });

    currentStage =
      "SECURITY_ASSESSED";

    logDepositCreateStage(
      currentStage,
      {
        allowed:
          security.allowed,

        blockingReasons:
          security.blockingReasons,

        warnings:
          security.warnings,
      },
    );

    if (!security.allowed) {
      return createKycJsonResponse(
        {
          success: false,

          code:
            "DEPOSIT_NOT_ALLOWED",

          message:
            security
              .blockingReasons[0] ??
            "This deposit request cannot be created.",

          blockingReasons:
            security.blockingReasons,

          warnings:
            security.warnings,
        },
        403,
      );
    }

    currentStage =
      "CREATING_DEPOSIT";

    logDepositCreateStage(
      currentStage,
      {
        userId:
          authenticatedUserId,

        accountId:
          requestedAccountId,

        method:
          requestedMethod,

        amount:
          requestedAmount,
      },
    );

    const result =
      await createDeposit({
        userId:
          user.id,

        accountId:
          parsed.data.accountId,

        method:
          parsed.data.method,

        amount:
          parsed.data.amount,
      });

    currentStage =
      "DEPOSIT_CREATED";

    logDepositCreateStage(
      currentStage,
      {
        depositId:
          result.deposit.id,

        publicId:
          result.deposit.publicId,

        reference:
          result.deposit.reference,
      },
    );

    currentStage =
      "SENDING_NOTIFICATION";

    logDepositCreateStage(
      currentStage,
      {
        depositId:
          result.deposit.id,

        userId:
          user.id,
      },
    );

    try {
      await notifyDepositCreated({
        userId:
          user.id,

        depositId:
          result.deposit.id,

        publicId:
          result.deposit.publicId,

        reference:
          result.deposit.reference,

        amount:
          result.deposit.amount,

        currency:
          result.deposit.currency,

        method:
          result.deposit.method,
      });

      currentStage =
        "NOTIFICATION_SENT";

      logDepositCreateStage(
        currentStage,
        {
          depositId:
            result.deposit.id,
        },
      );
    } catch (
      notificationError: unknown
    ) {
      logNotificationError({
        error:
          notificationError,

        userId:
          user.id,

        depositId:
          result.deposit.id,
      });
    }

    currentStage =
      "COMPLETED";

    logDepositCreateStage(
      currentStage,
      {
        depositId:
          result.deposit.id,

        status:
          "CREATED",
      },
    );

    return createKycJsonResponse(
      {
        success: true,

        message:
          "The deposit request was created successfully.",

        deposit:
          result.deposit,

        warnings:
          security.warnings,
      },
      201,
    );
  } catch (error: unknown) {
    logDepositCreateError({
      error,

      stage:
        currentStage,

      userId:
        authenticatedUserId,

      accountId:
        requestedAccountId,

      method:
        requestedMethod,

      amount:
        requestedAmount,
    });

    return handleKycRouteError(
      error,
    );
  }
}