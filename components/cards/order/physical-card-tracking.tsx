import type {
  LucideIcon,
} from "lucide-react";
import {
  Box,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Hash,
  PackageCheck,
  PackageSearch,
  Truck,
} from "lucide-react";

import TrackingProgress from "@/components/cards/order/tracking-progress";
import type {
  TrackingStepData,
} from "@/components/cards/order/tracking-step";

type PhysicalCardTrackingProps =
  Readonly<{
    reference: string;
    status: string;
    carrier?: string | null;
    trackingNumber?: string | null;
    estimatedDelivery?: string | null;
    steps: TrackingStepData[];
    isRefreshing?: boolean;
    lastUpdatedAt?: string | null;
  }>;

type TrackingStatusPresentation =
  Readonly<{
    label: string;
    description: string;
    icon: LucideIcon;
    badgeClassName: string;
    iconClassName: string;
  }>;

function normalizeStatus(
  value: string,
): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
}

function getStatusPresentation(
  status: string,
): TrackingStatusPresentation {
  switch (
    normalizeStatus(status)
  ) {
    case "APPROVED":
      return {
        label:
          "Request approved",
        description:
          "Your physical card request has been approved.",
        icon:
          CheckCircle2,
        badgeClassName:
          "border-blue-200 bg-blue-50 text-blue-700",
        iconClassName:
          "bg-blue-50 text-blue-600",
      };

    case "IN_PRODUCTION":
    case "PRODUCTION":
      return {
        label:
          "Card in production",
        description:
          "Your physical card is currently being prepared.",
        icon:
          PackageSearch,
        badgeClassName:
          "border-violet-200 bg-violet-50 text-violet-700",
        iconClassName:
          "bg-violet-50 text-violet-600",
      };

    case "SHIPPED":
      return {
        label:
          "Card shipped",
        description:
          "Your physical card has been handed to the delivery carrier.",
        icon:
          Truck,
        badgeClassName:
          "border-cyan-200 bg-cyan-50 text-cyan-700",
        iconClassName:
          "bg-cyan-50 text-cyan-600",
      };

    case "IN_TRANSIT":
      return {
        label:
          "Card in transit",
        description:
          "Your physical card is currently on its way.",
        icon:
          Truck,
        badgeClassName:
          "border-sky-200 bg-sky-50 text-sky-700",
        iconClassName:
          "bg-sky-50 text-sky-600",
      };

    case "OUT_FOR_DELIVERY":
      return {
        label:
          "Out for delivery",
        description:
          "Your physical card is scheduled to arrive soon.",
        icon:
          PackageSearch,
        badgeClassName:
          "border-amber-200 bg-amber-50 text-amber-700",
        iconClassName:
          "bg-amber-50 text-amber-600",
      };

    case "DELIVERED":
      return {
        label:
          "Card delivered",
        description:
          "Your physical card has been delivered successfully.",
        icon:
          PackageCheck,
        badgeClassName:
          "border-emerald-200 bg-emerald-50 text-emerald-700",
        iconClassName:
          "bg-emerald-50 text-emerald-600",
      };

    case "DELIVERY_FAILED":
    case "RETURNED":
    case "REJECTED":
    case "CANCELLED":
      return {
        label:
          status
            .toLowerCase()
            .replace(/_/g, " ")
            .replace(
              /\b\w/g,
              (letter) =>
                letter.toUpperCase(),
            ),
        description:
          "This card request requires your attention.",
        icon:
          CircleAlert,
        badgeClassName:
          "border-rose-200 bg-rose-50 text-rose-700",
        iconClassName:
          "bg-rose-50 text-rose-600",
      };

    case "REQUESTED":
    case "PENDING":
    default:
      return {
        label:
          "Request received",
        description:
          "Novera Bank has received your physical card request.",
        icon:
          Clock3,
        badgeClassName:
          "border-slate-200 bg-slate-50 text-slate-700",
        iconClassName:
          "bg-violet-50 text-violet-600",
      };
  }
}

function MetaItem({
  icon: Icon,
  label,
  value,
}: Readonly<{
  icon: LucideIcon;
  label: string;
  value: string;
}>) {
  return (
    <div className="flex min-h-24 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
      <Icon
        className="mt-0.5 size-5 shrink-0 text-violet-600"
        aria-hidden="true"
      />

      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold leading-6 text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function PhysicalCardTracking({
  reference,
  status,
  carrier,
  trackingNumber,
  estimatedDelivery,
  steps,
  isRefreshing = false,
  lastUpdatedAt = null,
}: PhysicalCardTrackingProps) {
  const statusPresentation =
    getStatusPresentation(
      status,
    );

  const StatusIcon =
    statusPresentation.icon;

  const safeReference =
    reference.trim() ||
    "Not available";

  const safeCarrier =
    carrier?.trim() ||
    "Not assigned yet";

  const safeTrackingNumber =
    trackingNumber?.trim() ||
    "Not available yet";

  const safeEstimatedDelivery =
    estimatedDelivery?.trim() ||
    "To be confirmed";

  const hasSteps =
    steps.length > 0;

  return (
    <section
      aria-labelledby="physical-card-tracking-title"
      className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-sm"
    >
      <div className="border-b border-slate-100 bg-[radial-gradient(circle_at_top_right,_rgba(124,58,237,0.12),_transparent_40%),linear-gradient(180deg,#ffffff_0%,#fafaff_100%)] p-5">
        <div className="flex items-start gap-4">
          <span
            className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${statusPresentation.iconClassName}`}
          >
            <StatusIcon
              className="size-6"
              aria-hidden="true"
            />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h1
                  id="physical-card-tracking-title"
                  className="text-xl font-bold text-slate-950"
                >
                  Card delivery tracking
                </h1>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Follow each stage of your physical card delivery.
                </p>
              </div>

              <span
                className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-xs font-bold ${statusPresentation.badgeClassName}`}
              >
                {statusPresentation.label}
              </span>
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-800">
              {statusPresentation.description}
            </p>

            {isRefreshing ? (
              <p
                role="status"
                className="mt-2 text-xs font-medium text-violet-600"
              >
                Updating tracking information…
              </p>
            ) : lastUpdatedAt ? (
              <p className="mt-2 text-xs text-slate-400">
                Last updated {lastUpdatedAt}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <MetaItem
            icon={Hash}
            label="Reference"
            value={safeReference}
          />

          <MetaItem
            icon={Truck}
            label="Carrier"
            value={safeCarrier}
          />

          <MetaItem
            icon={Hash}
            label="Tracking number"
            value={safeTrackingNumber}
          />

          <MetaItem
            icon={CalendarClock}
            label="Estimated delivery"
            value={safeEstimatedDelivery}
          />
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-950">
                Delivery progress
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                The most recent update appears first in the live tracking status.
              </p>
            </div>

            <Box
              className="size-5 shrink-0 text-slate-300"
              aria-hidden="true"
            />
          </div>

          {hasSteps ? (
            <div className="mt-5">
              <TrackingProgress
                steps={steps}
              />
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center">
              <Clock3
                className="mx-auto size-6 text-slate-400"
                aria-hidden="true"
              />

              <p className="mt-3 text-sm font-semibold text-slate-700">
                Tracking updates are not available yet.
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                The first delivery update will appear here as soon as your request is processed.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}