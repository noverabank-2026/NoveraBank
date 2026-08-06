import type { AdminCardRequestRecord } from "./queries";
import type {
  AdminCardDeliveryAddress,
  AdminCardRequestCustomer,
  AdminCardRequestDetail,
  AdminCardRequestListItem,
  AdminLinkedCard,
} from "./types";

function toIsoString(
  value: Date | null | undefined,
): string | null {
  return value ? value.toISOString() : null;
}

function serializeCustomer(
  record: AdminCardRequestRecord,
): AdminCardRequestCustomer {
  const fullName = [
    record.user.firstName,
    record.user.middleName,
    record.user.lastName,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  return {
    id: record.user.id,
    publicId: record.user.publicId,
    firstName: record.user.firstName,
    middleName: record.user.middleName,
    lastName: record.user.lastName,
    fullName,
    email: record.user.email,
    phone: record.user.phone,
    countryCode: record.user.countryCode,
    status: record.user.status,
    emailVerifiedAt: toIsoString(
      record.user.emailVerifiedAt,
    ),
    residenceCountryCode:
      record.user.profile?.residenceCountryCode ?? null,
    riskLevel: record.user.profile?.riskLevel ?? null,
  };
}

function serializeDeliveryAddress(
  record: AdminCardRequestRecord,
): AdminCardDeliveryAddress {
  const address = record.deliveryAddress;

  return {
    id: address.id,
    label: address.label,
    line1: address.line1,
    line2: address.line2,
    city: address.city,
    stateRegion: address.stateRegion,
    postalCode: address.postalCode,
    countryCode: address.countryCode,
    isPrimary: address.isPrimary,
    isVerified: address.isVerified,
    verifiedAt: toIsoString(address.verifiedAt),
  };
}

function serializeLinkedCard(
  record: AdminCardRequestRecord,
): AdminLinkedCard {
  if (!record.card) {
    return null;
  }

  return {
    id: record.card.id,
    publicId: record.card.publicId,
    type: record.card.type,
    network: record.card.network,
    status: record.card.status,
    last4: record.card.last4,
    cardholderName: record.card.cardholderName,
    expiryMonth: record.card.expiryMonth,
    expiryYear: record.card.expiryYear,
    createdAt: record.card.createdAt.toISOString(),
  };
}

export function serializeCardRequestListItem(
  record: AdminCardRequestRecord,
): AdminCardRequestListItem {
  return {
    id: record.id,
    customer: serializeCustomer(record),
    deliveryAddress: serializeDeliveryAddress(record),
    card: serializeLinkedCard(record),
    status: record.status,
    deliveryStatus: record.deliveryStatus,
    requestedAt: record.requestedAt.toISOString(),
    approvedAt: toIsoString(record.approvedAt),
    shippedAt: toIsoString(record.shippedAt),
    deliveredAt: toIsoString(record.deliveredAt),
    rejectedAt: toIsoString(record.rejectedAt),
    rejectionReason: record.rejectionReason,
    trackingNumber: record.trackingNumber,
    carrier: record.carrier,
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function serializeCardRequestDetail(
  record: AdminCardRequestRecord,
): AdminCardRequestDetail {
  return {
    ...serializeCardRequestListItem(record),
    providerReference: record.providerReference,
    manufacturer: record.manufacturer,
    productionCenter: record.productionCenter,
    productionStartedAt: toIsoString(
      record.productionStartedAt,
    ),
    productionCompletedAt: toIsoString(
      record.productionCompletedAt,
    ),
    qualityCheckStatus: record.qualityCheckStatus,
    qualityCheckedAt: toIsoString(
      record.qualityCheckedAt,
    ),
    qualityCheckNotes: record.qualityCheckNotes,
    shippingLabel: record.shippingLabel,
    trackingUrl: record.trackingUrl,
    estimatedDeliveryAt: toIsoString(
      record.estimatedDeliveryAt,
    ),
    deliveryAttempts: record.deliveryAttempts,
    receiverName: record.receiverName,
    receiverSignature: record.receiverSignature,
    proofOfDelivery: record.proofOfDelivery,
    createdAt: record.createdAt.toISOString(),
  };
}
