"use client";

import { useState } from "react";

interface ShippingPayload {
  trackingNumber: string;
  carrier: string;
  trackingUrl?: string;
  estimatedDeliveryAt?: string;
}

interface UpdateCardShippingDialogProps {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onConfirm: (
    payload: ShippingPayload,
  ) => void;
}

export default function UpdateCardShippingDialog({
  open,
  loading = false,
  onClose,
  onConfirm,
}: UpdateCardShippingDialogProps) {
  const [trackingNumber, setTrackingNumber] =
    useState("");
  const [carrier, setCarrier] =
    useState("");
  const [trackingUrl, setTrackingUrl] =
    useState("");
  const [
    estimatedDeliveryAt,
    setEstimatedDeliveryAt,
  ] = useState("");

  if (!open) return null;

  const valid =
    trackingNumber.trim().length >= 2 &&
    carrier.trim().length >= 2;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-slate-950">
          Mark card as shipped
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Add the real carrier and tracking information.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <input
            value={trackingNumber}
            onChange={(event) =>
              setTrackingNumber(
                event.target.value,
              )
            }
            placeholder="Tracking number"
            className="h-11 rounded-2xl border border-slate-200 px-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          />

          <input
            value={carrier}
            onChange={(event) =>
              setCarrier(event.target.value)
            }
            placeholder="Carrier"
            className="h-11 rounded-2xl border border-slate-200 px-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
          />

          <input
            value={trackingUrl}
            onChange={(event) =>
              setTrackingUrl(
                event.target.value,
              )
            }
            placeholder="Tracking URL (optional)"
            className="h-11 rounded-2xl border border-slate-200 px-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 sm:col-span-2"
          />

          <input
            type="datetime-local"
            value={estimatedDeliveryAt}
            onChange={(event) =>
              setEstimatedDeliveryAt(
                event.target.value,
              )
            }
            className="h-11 rounded-2xl border border-slate-200 px-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 sm:col-span-2"
          />
        </div>

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() =>
              onConfirm({
                trackingNumber:
                  trackingNumber.trim(),
                carrier: carrier.trim(),
                trackingUrl:
                  trackingUrl.trim() ||
                  undefined,
                estimatedDeliveryAt:
                  estimatedDeliveryAt
                    ? new Date(
                        estimatedDeliveryAt,
                      ).toISOString()
                    : undefined,
              })
            }
            disabled={loading || !valid}
            className="rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Mark shipped"}
          </button>
        </div>
      </div>
    </div>
  );
}
