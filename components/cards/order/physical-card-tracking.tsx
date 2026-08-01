import {
  Box,
  CalendarClock,
  Hash,
  Truck,
} from "lucide-react";

import TrackingProgress from "@/components/cards/order/tracking-progress";
import type {
  TrackingStepData,
} from "@/components/cards/order/tracking-step";

type PhysicalCardTrackingProps = Readonly<{
  reference: string;
  status: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  estimatedDelivery?: string | null;
  steps: TrackingStepData[];
}>;

function MetaItem({
  icon: Icon,
  label,
  value,
}: Readonly<{
  icon: typeof Hash;
  label: string;
  value: string;
}>) {
  return (
    <div className="flex gap-3 rounded-2xl bg-slate-50 p-4">
      <Icon
        className="mt-0.5 size-5 shrink-0 text-violet-600"
        aria-hidden="true"
      />

      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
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
}: PhysicalCardTrackingProps) {
  return (
    <section className="rounded-[30px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <Box
            className="size-6"
            aria-hidden="true"
          />
        </span>

        <div>
          <h1 className="text-xl font-bold text-slate-950">
            Card delivery tracking
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Current status:{" "}
            <span className="font-bold text-slate-800">
              {status}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <MetaItem
          icon={Hash}
          label="Reference"
          value={reference}
        />

        <MetaItem
          icon={Truck}
          label="Carrier"
          value={carrier ?? "Not assigned yet"}
        />

        <MetaItem
          icon={Hash}
          label="Tracking number"
          value={trackingNumber ?? "Not available yet"}
        />

        <MetaItem
          icon={CalendarClock}
          label="Estimated delivery"
          value={estimatedDelivery ?? "To be confirmed"}
        />
      </div>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <h2 className="text-base font-bold text-slate-950">
          Progress
        </h2>

        <TrackingProgress
          steps={steps}
        />
      </div>
    </section>
  );
}
