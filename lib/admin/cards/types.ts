import type {
  CardNetwork,
  CardQualityCheckStatus,
  CardRequestStatus,
  CardStatus,
  CardType,
  DeliveryStatus,
} from "@prisma/client";

export const ADMIN_CARD_REQUEST_ACTIONS = [
  "APPROVE",
  "REJECT",
  "REQUEST_INFORMATION",
  "START_PRODUCTION",
  "COMPLETE_PRODUCTION",
  "MARK_SHIPPED",
  "MARK_IN_TRANSIT",
  "MARK_DELIVERED",
  "MARK_DELIVERY_FAILED",
  "MARK_RETURNED",
  "CANCEL",
] as const;

export type AdminCardRequestAction =
  (typeof ADMIN_CARD_REQUEST_ACTIONS)[number];

export type AdminCardRequestListInput = {
  page: number;
  pageSize: number;
  search?: string;
  status?: CardRequestStatus;
  deliveryStatus?: DeliveryStatus;
};

export type AdminCardRequestActionInput =
  | { action: "APPROVE"; note?: string }
  | { action: "REJECT"; reason: string }
  | { action: "REQUEST_INFORMATION"; message: string }
  | {
      action: "START_PRODUCTION";
      manufacturer?: string;
      productionCenter?: string;
      note?: string;
    }
  | {
      action: "COMPLETE_PRODUCTION";
      qualityCheckStatus: "PASSED" | "FAILED" | "REWORK_REQUIRED";
      qualityCheckNotes?: string;
    }
  | {
      action: "MARK_SHIPPED";
      trackingNumber: string;
      carrier: string;
      trackingUrl?: string;
      shippingLabel?: string;
      estimatedDeliveryAt?: string;
    }
  | { action: "MARK_IN_TRANSIT"; note?: string }
  | {
      action: "MARK_DELIVERED";
      receiverName?: string;
      receiverSignature?: string;
      proofOfDelivery?: string;
    }
  | { action: "MARK_DELIVERY_FAILED"; reason: string }
  | { action: "MARK_RETURNED"; reason: string }
  | { action: "CANCEL"; reason: string };

export type AdminCardRequestCustomer = {
  id: string;
  publicId: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  fullName: string;
  email: string;
  phone: string | null;
  countryCode: string;
  status: string;
  emailVerifiedAt: string | null;
  residenceCountryCode: string | null;
  riskLevel: string | null;
};

export type AdminCardDeliveryAddress = {
  id: string;
  label: string | null;
  line1: string;
  line2: string | null;
  city: string;
  stateRegion: string | null;
  postalCode: string;
  countryCode: string;
  isPrimary: boolean;
  isVerified: boolean;
  verifiedAt: string | null;
};

export type AdminLinkedCard = {
  id: string;
  publicId: string;
  type: CardType;
  network: CardNetwork;
  status: CardStatus;
  last4: string;
  cardholderName: string;
  expiryMonth: number;
  expiryYear: number;
  createdAt: string;
} | null;

export type AdminCardRequestListItem = {
  id: string;
  customer: AdminCardRequestCustomer;
  deliveryAddress: AdminCardDeliveryAddress;
  card: AdminLinkedCard;
  status: CardRequestStatus;
  deliveryStatus: DeliveryStatus;
  requestedAt: string;
  approvedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  trackingNumber: string | null;
  carrier: string | null;
  updatedAt: string;
};

export type AdminCardRequestDetail = AdminCardRequestListItem & {
  providerReference: string | null;
  manufacturer: string | null;
  productionCenter: string | null;
  productionStartedAt: string | null;
  productionCompletedAt: string | null;
  qualityCheckStatus: CardQualityCheckStatus;
  qualityCheckedAt: string | null;
  qualityCheckNotes: string | null;
  shippingLabel: string | null;
  trackingUrl: string | null;
  estimatedDeliveryAt: string | null;
  deliveryAttempts: number;
  receiverName: string | null;
  receiverSignature: string | null;
  proofOfDelivery: string | null;
  createdAt: string;
};

export type AdminCardRequestSummary = {
  total: number;
  byStatus: Partial<Record<CardRequestStatus, number>>;
  byDeliveryStatus: Partial<Record<DeliveryStatus, number>>;
};

export type AdminCardRequestListResponse = {
  items: AdminCardRequestListItem[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
  summary: AdminCardRequestSummary;
};

export type AdminCardRequestActionResult = {
  request: AdminCardRequestDetail;
  action: AdminCardRequestAction;
  notificationQueued: boolean;
  emailQueued: boolean;
};
