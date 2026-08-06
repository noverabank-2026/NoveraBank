import {
  AuditActorType,
  CardQualityCheckStatus,
  CardRequestStatus,
  DeliveryStatus,
  EmailCategory,
  NotificationChannel,
  NotificationStatus,
  NotificationType,
  Prisma,
} from "@prisma/client";

import { prisma } from "@/lib/prisma";

import {
  adminCardRequestInclude,
  findAdminCardRequestById,
  findAdminCardRequests,
  getAdminCardRequestSummary,
} from "./queries";
import {
  serializeCardRequestDetail,
  serializeCardRequestListItem,
} from "./serializers";
import type {
  AdminCardRequestAction,
  AdminCardRequestActionInput,
  AdminCardRequestActionResult,
  AdminCardRequestListInput,
  AdminCardRequestListResponse,
} from "./types";

export class AdminCardRequestError extends Error {
  constructor(
    public readonly code:
      | "CARD_REQUEST_NOT_FOUND"
      | "INVALID_CARD_REQUEST_TRANSITION"
      | "CARD_REQUEST_ACTION_FAILED",
    message: string,
    public readonly statusCode: 404 | 409 | 500,
  ) {
    super(message);
    this.name = "AdminCardRequestError";
  }
}

type ActionMessage = {
  title: string;
  body: string;
  emailSubject: string;
  emailCategory: EmailCategory;
};

function assertStatus(
  currentStatus: CardRequestStatus,
  allowedStatuses: readonly CardRequestStatus[],
  action: AdminCardRequestAction,
): void {
  if (!allowedStatuses.includes(currentStatus)) {
    throw new AdminCardRequestError(
      "INVALID_CARD_REQUEST_TRANSITION",
      `Action ${action} is not allowed while the request status is ${currentStatus}.`,
      409,
    );
  }
}

function createSnapshot(request: {
  id: string;
  status: CardRequestStatus;
  deliveryStatus: DeliveryStatus;
  approvedAt: Date | null;
  rejectedAt: Date | null;
  shippedAt: Date | null;
  deliveredAt: Date | null;
  rejectionReason: string | null;
  productionStartedAt: Date | null;
  productionCompletedAt: Date | null;
  qualityCheckStatus: CardQualityCheckStatus;
  trackingNumber: string | null;
  carrier: string | null;
  updatedAt: Date;
}): Prisma.InputJsonObject {
  return {
    id: request.id,
    status: request.status,
    deliveryStatus: request.deliveryStatus,
    approvedAt: request.approvedAt?.toISOString() ?? null,
    rejectedAt: request.rejectedAt?.toISOString() ?? null,
    shippedAt: request.shippedAt?.toISOString() ?? null,
    deliveredAt: request.deliveredAt?.toISOString() ?? null,
    rejectionReason: request.rejectionReason,
    productionStartedAt:
      request.productionStartedAt?.toISOString() ?? null,
    productionCompletedAt:
      request.productionCompletedAt?.toISOString() ?? null,
    qualityCheckStatus: request.qualityCheckStatus,
    trackingNumber: request.trackingNumber,
    carrier: request.carrier,
    updatedAt: request.updatedAt.toISOString(),
  };
}

function createActionMessage(
  action: AdminCardRequestActionInput,
): ActionMessage {
  switch (action.action) {
    case "APPROVE":
      return {
        title: "Physical card request approved",
        body:
          "Your physical card request has been approved. We will notify you when production starts and when the card is shipped.",
        emailSubject:
          "Your Novera physical card request was approved",
        emailCategory: EmailCategory.APPROVED,
      };

    case "REJECT":
      return {
        title: "Physical card request rejected",
        body: `Your physical card request could not be approved. Reason: ${action.reason}`,
        emailSubject:
          "Update about your Novera physical card request",
        emailCategory: EmailCategory.REJECTED,
      };

    case "REQUEST_INFORMATION":
      return {
        title: "Additional information required",
        body: `Additional information is required to continue processing your physical card request: ${action.message}`,
        emailSubject:
          "Additional information required for your Novera card request",
        emailCategory: EmailCategory.REQUESTED,
      };

    case "START_PRODUCTION":
      return {
        title: "Your physical card is in production",
        body:
          "Production of your Novera physical card has started.",
        emailSubject:
          "Your Novera physical card is now in production",
        emailCategory: EmailCategory.PRODUCED,
      };

    case "COMPLETE_PRODUCTION":
      return action.qualityCheckStatus === "PASSED"
        ? {
            title: "Your physical card was produced",
            body:
              "Your Novera physical card has completed production and passed quality control.",
            emailSubject:
              "Your Novera physical card has been produced",
            emailCategory: EmailCategory.PRODUCED,
          }
        : {
            title: "Physical card production update",
            body:
              "Your physical card remains under internal production review. No action is required from you at this time.",
            emailSubject:
              "Production update for your Novera physical card",
            emailCategory: EmailCategory.SYSTEM,
          };

    case "MARK_SHIPPED":
      return {
        title: "Your physical card was shipped",
        body: `Your Novera physical card has been shipped with ${action.carrier}. Tracking number: ${action.trackingNumber}.`,
        emailSubject:
          "Your Novera physical card has been shipped",
        emailCategory: EmailCategory.SHIPPED,
      };

    case "MARK_IN_TRANSIT":
      return {
        title: "Your physical card is in transit",
        body:
          "Your Novera physical card is currently in transit.",
        emailSubject:
          "Your Novera physical card is in transit",
        emailCategory: EmailCategory.SHIPPED,
      };

    case "MARK_DELIVERED":
      return {
        title: "Your physical card was delivered",
        body:
          "Your Novera physical card has been marked as delivered.",
        emailSubject:
          "Your Novera physical card was delivered",
        emailCategory: EmailCategory.DELIVERED,
      };

    case "MARK_DELIVERY_FAILED":
      return {
        title: "Physical card delivery failed",
        body: `The delivery attempt for your Novera physical card was unsuccessful. Reason: ${action.reason}`,
        emailSubject:
          "Delivery update for your Novera physical card",
        emailCategory: EmailCategory.SYSTEM,
      };

    case "MARK_RETURNED":
      return {
        title: "Physical card returned",
        body: `Your Novera physical card shipment was returned. Reason: ${action.reason}`,
        emailSubject:
          "Your Novera physical card shipment was returned",
        emailCategory: EmailCategory.SYSTEM,
      };

    case "CANCEL":
      return {
        title: "Physical card request cancelled",
        body: `Your physical card request was cancelled. Reason: ${action.reason}`,
        emailSubject:
          "Your Novera physical card request was cancelled",
        emailCategory: EmailCategory.SYSTEM,
      };
  }
}

function buildUpdateData(
  request: {
    status: CardRequestStatus;
    qualityCheckStatus: CardQualityCheckStatus;
  },
  action: AdminCardRequestActionInput,
  now: Date,
): Prisma.PhysicalCardRequestUpdateInput {
  switch (action.action) {
    case "APPROVE":
      assertStatus(
        request.status,
        [CardRequestStatus.PENDING],
        action.action,
      );
      return {
        status: CardRequestStatus.APPROVED,
        deliveryStatus: DeliveryStatus.PREPARING,
        approvedAt: now,
        rejectedAt: null,
        rejectionReason: null,
      };

    case "REJECT":
      assertStatus(
        request.status,
        [CardRequestStatus.PENDING, CardRequestStatus.APPROVED],
        action.action,
      );
      return {
        status: CardRequestStatus.REJECTED,
        rejectedAt: now,
        rejectionReason: action.reason,
      };

    case "REQUEST_INFORMATION":
      assertStatus(
        request.status,
        [CardRequestStatus.PENDING],
        action.action,
      );
      return {};

    case "START_PRODUCTION":
      assertStatus(
        request.status,
        [CardRequestStatus.APPROVED],
        action.action,
      );
      return {
        status: CardRequestStatus.IN_PRODUCTION,
        deliveryStatus: DeliveryStatus.PREPARING,
        productionStartedAt: now,
        manufacturer: action.manufacturer,
        productionCenter: action.productionCenter,
      };

    case "COMPLETE_PRODUCTION":
      assertStatus(
        request.status,
        [CardRequestStatus.IN_PRODUCTION],
        action.action,
      );
      return {
        productionCompletedAt:
          action.qualityCheckStatus === "PASSED" ? now : undefined,
        qualityCheckStatus: action.qualityCheckStatus,
        qualityCheckedAt: now,
        qualityCheckNotes: action.qualityCheckNotes,
      };

    case "MARK_SHIPPED":
      assertStatus(
        request.status,
        [CardRequestStatus.IN_PRODUCTION],
        action.action,
      );
      if (
        request.qualityCheckStatus !==
        CardQualityCheckStatus.PASSED
      ) {
        throw new AdminCardRequestError(
          "INVALID_CARD_REQUEST_TRANSITION",
          "The physical card cannot be shipped before it passes quality control.",
          409,
        );
      }
      return {
        status: CardRequestStatus.SHIPPED,
        deliveryStatus: DeliveryStatus.SHIPPED,
        shippedAt: now,
        trackingNumber: action.trackingNumber,
        carrier: action.carrier,
        trackingUrl: action.trackingUrl,
        shippingLabel: action.shippingLabel,
        estimatedDeliveryAt: action.estimatedDeliveryAt
          ? new Date(action.estimatedDeliveryAt)
          : undefined,
      };

    case "MARK_IN_TRANSIT":
      assertStatus(
        request.status,
        [CardRequestStatus.SHIPPED],
        action.action,
      );
      return { deliveryStatus: DeliveryStatus.IN_TRANSIT };

    case "MARK_DELIVERED":
      assertStatus(
        request.status,
        [CardRequestStatus.SHIPPED],
        action.action,
      );
      return {
        status: CardRequestStatus.DELIVERED,
        deliveryStatus: DeliveryStatus.DELIVERED,
        deliveredAt: now,
        receiverName: action.receiverName,
        receiverSignature: action.receiverSignature,
        proofOfDelivery: action.proofOfDelivery,
      };

    case "MARK_DELIVERY_FAILED":
      assertStatus(
        request.status,
        [CardRequestStatus.SHIPPED],
        action.action,
      );
      return {
        deliveryStatus: DeliveryStatus.FAILED,
        deliveryAttempts: { increment: 1 },
      };

    case "MARK_RETURNED":
      assertStatus(
        request.status,
        [CardRequestStatus.SHIPPED, CardRequestStatus.DELIVERED],
        action.action,
      );
      return { deliveryStatus: DeliveryStatus.RETURNED };

    case "CANCEL":
      assertStatus(
        request.status,
        [CardRequestStatus.PENDING, CardRequestStatus.APPROVED],
        action.action,
      );
      return { status: CardRequestStatus.CANCELLED };
  }
}

function buildActionMetadata(
  action: AdminCardRequestActionInput,
): Prisma.InputJsonObject {
  switch (action.action) {
    case "APPROVE":
      return { note: action.note ?? null };
    case "REJECT":
      return { reason: action.reason };
    case "REQUEST_INFORMATION":
      return { message: action.message };
    case "START_PRODUCTION":
      return {
        manufacturer: action.manufacturer ?? null,
        productionCenter: action.productionCenter ?? null,
        note: action.note ?? null,
      };
    case "COMPLETE_PRODUCTION":
      return {
        qualityCheckStatus: action.qualityCheckStatus,
        qualityCheckNotes: action.qualityCheckNotes ?? null,
      };
    case "MARK_SHIPPED":
      return {
        trackingNumber: action.trackingNumber,
        carrier: action.carrier,
        trackingUrl: action.trackingUrl ?? null,
        estimatedDeliveryAt: action.estimatedDeliveryAt ?? null,
      };
    case "MARK_IN_TRANSIT":
      return { note: action.note ?? null };
    case "MARK_DELIVERED":
      return {
        receiverName: action.receiverName ?? null,
        receiverSignature: action.receiverSignature ?? null,
        proofOfDelivery: action.proofOfDelivery ?? null,
      };
    case "MARK_DELIVERY_FAILED":
    case "MARK_RETURNED":
    case "CANCEL":
      return { reason: action.reason };
  }
}

export async function listAdminCardRequests(
  input: AdminCardRequestListInput,
): Promise<AdminCardRequestListResponse> {
  const [listResult, summary] = await Promise.all([
    findAdminCardRequests(input),
    getAdminCardRequestSummary(),
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(listResult.totalItems / input.pageSize),
  );

  return {
    items: listResult.records.map(serializeCardRequestListItem),
    pagination: {
      page: input.page,
      pageSize: input.pageSize,
      totalItems: listResult.totalItems,
      totalPages,
      hasPreviousPage: input.page > 1,
      hasNextPage: input.page < totalPages,
    },
    summary,
  };
}

export async function getAdminCardRequest(requestId: string) {
  const request = await findAdminCardRequestById(requestId);

  if (!request) {
    throw new AdminCardRequestError(
      "CARD_REQUEST_NOT_FOUND",
      "The physical card request was not found.",
      404,
    );
  }

  return serializeCardRequestDetail(request);
}

export async function performAdminCardRequestAction(
  requestId: string,
  adminId: string,
  action: AdminCardRequestActionInput,
): Promise<AdminCardRequestActionResult> {
  try {
    return await prisma.$transaction(
      async (transaction) => {
        const current = await findAdminCardRequestById(
          requestId,
          transaction,
        );

        if (!current) {
          throw new AdminCardRequestError(
            "CARD_REQUEST_NOT_FOUND",
            "The physical card request was not found.",
            404,
          );
        }

        const beforeData = createSnapshot(current);
        const now = new Date();
        const updateData = buildUpdateData(current, action, now);

        const updated =
          Object.keys(updateData).length > 0
            ? await transaction.physicalCardRequest.update({
                where: { id: requestId },
                data: updateData,
                include: adminCardRequestInclude,
              })
            : current;

        const afterData = createSnapshot(updated);
        const message = createActionMessage(action);

        const notification = await transaction.notification.create({
          data: {
            userId: current.userId,
            type: NotificationType.CARD,
            channel: NotificationChannel.EMAIL,
            status: NotificationStatus.QUEUED,
            title: message.title,
            body: message.body,
            data: {
              physicalCardRequestId: current.id,
              action: action.action,
            },
          },
        });

        const email = await transaction.emailTracking.create({
          data: {
            userId: current.userId,
            physicalCardRequestId: current.id,
            category: message.emailCategory,
            recipient: current.user.email,
            subject: message.emailSubject,
            metadata: {
              notificationId: notification.id,
              body: message.body,
              action: action.action,
              physicalCardRequestId: current.id,
            },
          },
        });

        await transaction.auditLog.create({
          data: {
            actorId: adminId,
            actorType: AuditActorType.STAFF,
            action: `PHYSICAL_CARD_REQUEST_${action.action}`,
            entityType: "PhysicalCardRequest",
            entityId: current.id,
            beforeData,
            afterData,
            metadata: buildActionMetadata(action),
          },
        });

        return {
          request: serializeCardRequestDetail(updated),
          action: action.action,
          notificationQueued:
            notification.status === NotificationStatus.QUEUED,
          emailQueued: email.status === "QUEUED",
        };
      },
      {
        isolationLevel:
          Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  } catch (error) {
    if (error instanceof AdminCardRequestError) {
      throw error;
    }

    console.error("[ADMIN_CARD_REQUEST_ACTION_ERROR]", {
      requestId,
      adminId,
      action: action.action,
      error,
    });

    throw new AdminCardRequestError(
      "CARD_REQUEST_ACTION_FAILED",
      "The physical card request action could not be completed.",
      500,
    );
  }
}
