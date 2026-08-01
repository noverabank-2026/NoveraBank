import {
  Prisma,
} from "@prisma/client";

import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";
import {
  prisma,
} from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const DEFAULT_ESTIMATED_DELIVERY =
  "15–30 business days";

type RouteContext = Readonly<{
  params: Promise<{
    orderId: string;
  }>;
}>;

type TrackingEvent = Readonly<{
  id: string;
  status: string;
  title: string;
  description: string;
  location: string | null;
  occurredAt: string;
  formattedDate: string;
}>;

type TrackingStatusDefinition =
  Readonly<{
    status: string;
    title: string;
    description: string;
  }>;

function applyNoStoreHeaders(
  response: Response,
): Response {
  response.headers.set(
    "Cache-Control",
    [
      "private",
      "no-store",
      "no-cache",
      "must-revalidate",
      "max-age=0",
    ].join(", "),
  );

  response.headers.set(
    "Pragma",
    "no-cache",
  );

  response.headers.set(
    "Expires",
    "0",
  );

  response.headers.set(
    "X-Content-Type-Options",
    "nosniff",
  );

  return response;
}

function createTrackingJsonResponse(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return applyNoStoreHeaders(
    createKycJsonResponse(
      body,
      status,
    ),
  );
}

function formatTrackingDate(
  value: Date,
): string {
  return new Intl.DateTimeFormat(
    "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(value);
}

function normalizeStatus(
  value: string | null | undefined,
): string {
  return (
    value
      ?.trim()
      .toUpperCase()
      .replace(/[\s-]+/g, "_") ??
    ""
  );
}

function getEffectiveTrackingStatus(
  orderStatus: string,
  deliveryStatus:
    | string
    | null,
): string {
  const normalizedOrderStatus =
    normalizeStatus(
      orderStatus,
    );

  const normalizedDeliveryStatus =
    normalizeStatus(
      deliveryStatus,
    );

  /*
   * Delivery progress becomes the most relevant status
   * after the physical card has been dispatched.
   */
  if (
    [
      "SHIPPED",
      "IN_TRANSIT",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "DELIVERY_FAILED",
      "RETURNED",
    ].includes(
      normalizedDeliveryStatus,
    )
  ) {
    return normalizedDeliveryStatus;
  }

  return (
    normalizedOrderStatus ||
    normalizedDeliveryStatus ||
    "PENDING"
  );
}

function getTrackingStatusDefinition(
  status: string,
): TrackingStatusDefinition {
  switch (
    normalizeStatus(status)
  ) {
    case "APPROVED":
      return {
        status: "APPROVED",
        title: "Request approved",
        description:
          "Your physical card request has been approved by Novera Bank.",
      };

    case "IN_PRODUCTION":
    case "PRODUCTION":
      return {
        status:
          "IN_PRODUCTION",
        title:
          "Card in production",
        description:
          "Your physical card is currently being produced.",
      };

    case "SHIPPED":
      return {
        status: "SHIPPED",
        title: "Card shipped",
        description:
          "Your physical card has been handed over to the delivery carrier.",
      };

    case "IN_TRANSIT":
      return {
        status: "IN_TRANSIT",
        title: "Card in transit",
        description:
          "Your physical card is currently on its way to your delivery address.",
      };

    case "OUT_FOR_DELIVERY":
      return {
        status:
          "OUT_FOR_DELIVERY",
        title:
          "Out for delivery",
        description:
          "Your physical card is scheduled to be delivered today.",
      };

    case "DELIVERED":
      return {
        status: "DELIVERED",
        title: "Card delivered",
        description:
          "Your physical card has been delivered successfully.",
      };

    case "DELIVERY_FAILED":
      return {
        status:
          "DELIVERY_FAILED",
        title:
          "Delivery attempt failed",
        description:
          "The carrier could not complete the delivery. Please review the tracking information.",
      };

    case "RETURNED":
      return {
        status: "RETURNED",
        title:
          "Card returned",
        description:
          "The physical card was returned to the sender.",
      };

    case "REJECTED":
      return {
        status: "REJECTED",
        title:
          "Request declined",
        description:
          "Your physical card request could not be approved.",
      };

    case "CANCELLED":
      return {
        status: "CANCELLED",
        title:
          "Request cancelled",
        description:
          "Your physical card request has been cancelled.",
      };

    case "PENDING":
    case "REQUESTED":
    default:
      return {
        status: "PENDING",
        title:
          "Request received",
        description:
          "Novera Bank received your physical card request.",
      };
  }
}

function createRequestedEvent(
  input: Readonly<{
    orderId: string;
    requestedAt: Date;
  }>,
): TrackingEvent {
  return {
    id:
      `${input.orderId}-requested`,

    status: "PENDING",

    title:
      "Request received",

    description:
      "Novera Bank received your physical card request.",

    location: null,

    occurredAt:
      input.requestedAt.toISOString(),

    formattedDate:
      formatTrackingDate(
        input.requestedAt,
      ),
  };
}

function createCurrentStatusEvent(
  input: Readonly<{
    orderId: string;
    status: string;
    requestedAt: Date;
    carrierName:
      | string
      | null;
  }>,
): TrackingEvent | null {
  const definition =
    getTrackingStatusDefinition(
      input.status,
    );

  /*
   * The initial request event already represents
   * the PENDING stage, so it must not be duplicated.
   */
  if (
    definition.status ===
    "PENDING"
  ) {
    return null;
  }

  /*
   * The current schema does not expose a separate
   * timestamp for every status transition. We use the
   * known request timestamp until dedicated tracking
   * event records are introduced.
   */
  return {
    id:
      `${input.orderId}-${definition.status.toLowerCase()}`,

    status:
      definition.status,

    title:
      definition.title,

    description:
      definition.description,

    location:
      input.carrierName,

    occurredAt:
      input.requestedAt.toISOString(),

    formattedDate:
      formatTrackingDate(
        input.requestedAt,
      ),
  };
}

function buildTrackingEvents(
  input: Readonly<{
    orderId: string;
    currentStatus: string;
    requestedAt: Date;
    carrierName:
      | string
      | null;
  }>,
): TrackingEvent[] {
  const requestedEvent =
    createRequestedEvent({
      orderId:
        input.orderId,

      requestedAt:
        input.requestedAt,
    });

  const currentEvent =
    createCurrentStatusEvent({
      orderId:
        input.orderId,

      status:
        input.currentStatus,

      requestedAt:
        input.requestedAt,

      carrierName:
        input.carrierName,
    });

  return currentEvent
    ? [
        requestedEvent,
        currentEvent,
      ]
    : [
        requestedEvent,
      ];
}

function handleTrackingRouteError(
  error: unknown,
): Response {
  if (
    error instanceof
    Prisma.PrismaClientKnownRequestError
  ) {
    if (
      error.code === "P2023"
    ) {
      return createTrackingJsonResponse(
        {
          success: false,
          code:
            "INVALID_CARD_ORDER_IDENTIFIER",
          message:
            "The card order identifier is invalid.",
        },
        422,
      );
    }

    if (
      error.code === "P2025"
    ) {
      return createTrackingJsonResponse(
        {
          success: false,
          code:
            "CARD_ORDER_NOT_FOUND",
          message:
            "The card order was not found.",
        },
        404,
      );
    }
  }

  console.error(
    "[PHYSICAL_CARD_TRACKING_ROUTE_ERROR]",
    error instanceof Error
      ? {
          name:
            error.name,

          message:
            error.message,

          stack:
            process.env
              .NODE_ENV ===
            "development"
              ? error.stack
              : undefined,
        }
      : {
          message:
            "Unknown card tracking error.",
        },
  );

  const response =
    handleKycRouteError(
      error,
    );

  return applyNoStoreHeaders(
    response,
  );
}

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const user =
      await requireKycUser();

    const params =
      await context.params;

    const orderIdentifier =
      params.orderId?.trim() ??
      "";

    if (
      !orderIdentifier ||
      orderIdentifier.length >
        191
    ) {
      return createTrackingJsonResponse(
        {
          success: false,
          code:
            "INVALID_CARD_ORDER_IDENTIFIER",
          message:
            "A valid card order identifier is required.",
        },
        422,
      );
    }

    /*
     * Both the internal request ID and the public
     * provider reference can be used to open tracking.
     *
     * Both fields are strings, so this lookup does not
     * introduce the CUID-versus-UUID Prisma P2023 issue.
     */
    const order =
      await prisma
        .physicalCardRequest
        .findFirst({
          where: {
            userId:
              user.id,

            OR: [
              {
                id:
                  orderIdentifier,
              },
              {
                providerReference:
                  orderIdentifier,
              },
            ],
          },

          select: {
            id: true,
            cardId: true,

            providerReference:
              true,

            status: true,
            deliveryStatus:
              true,

            carrier: true,
            trackingNumber:
              true,

            requestedAt: true,
          },
        });

    if (!order) {
      return createTrackingJsonResponse(
        {
          success: false,
          code:
            "CARD_ORDER_NOT_FOUND",
          message:
            "The card order was not found.",
        },
        404,
      );
    }

    const effectiveStatus =
      getEffectiveTrackingStatus(
        String(
          order.status,
        ),

        order.deliveryStatus
          ? String(
              order.deliveryStatus,
            )
          : null,
      );

    const events =
      buildTrackingEvents({
        orderId:
          order.id,

        currentStatus:
          effectiveStatus,

        requestedAt:
          order.requestedAt,

        carrierName:
          order.carrier,
      });

    return createTrackingJsonResponse(
      {
        success: true,

        tracking: {
          orderId:
            order.id,

          cardId:
            order.cardId,

          reference:
            order.providerReference ??
            order.id,

          status:
            effectiveStatus,

          orderStatus:
            String(
              order.status,
            ),

          deliveryStatus:
            order.deliveryStatus
              ? String(
                  order.deliveryStatus,
                )
              : null,

          carrierName:
            order.carrier,

          trackingNumber:
            order.trackingNumber,

          estimatedDelivery:
            DEFAULT_ESTIMATED_DELIVERY,

          events,
        },
      },
      200,
    );
  } catch (error) {
    return handleTrackingRouteError(
      error,
    );
  }
}