"use client";

import {
  AlertCircle,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import {
  useSearchParams,
} from "next/navigation";
import {
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";

import PhysicalCardOrderSuccess from "@/components/cards/order/physical-card-order-success";

const CARD_ORDER_RESULT_STORAGE_KEY =
  "novera-card-order-result";

type StoredCardOrderResult =
  Readonly<{
    id?: string;
    publicId?: string;
    cardId?: string;
    reference?: string;
    status?: string;
    estimatedDelivery?: string;
    shippingMethodName?: string;
    createdAt?: string;
  }>;

function readStoredOrderResult():
  StoredCardOrderResult | null {
  if (
    typeof window ===
    "undefined"
  ) {
    return null;
  }

  try {
    const storedValue =
      window.sessionStorage.getItem(
        CARD_ORDER_RESULT_STORAGE_KEY,
      );

    if (!storedValue) {
      return null;
    }

    const parsed: unknown =
      JSON.parse(storedValue);

    if (
      !parsed ||
      typeof parsed !==
        "object"
    ) {
      return null;
    }

    return parsed as
      StoredCardOrderResult;
  } catch {
    return null;
  }
}

function LoadingState() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-16">
      <div className="mx-auto flex min-h-64 max-w-xl flex-col items-center justify-center rounded-[30px] border border-slate-200 bg-white p-6 text-center shadow-sm">
        <span className="flex size-14 items-center justify-center rounded-full bg-violet-50 text-violet-600">
          <Loader2
            className="size-6 animate-spin"
            aria-hidden="true"
          />
        </span>

        <h1 className="mt-5 text-xl font-bold text-slate-950">
          Loading your card order
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          We are preparing your confirmation details.
        </p>
      </div>
    </main>
  );
}

function MissingOrderState() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-16">
      <div className="mx-auto max-w-xl rounded-[30px] border border-amber-200 bg-white p-6 shadow-sm">
        <span className="flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertCircle
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <h1 className="mt-5 text-2xl font-bold text-slate-950">
          Card order not found
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          The order confirmation does not contain a valid physical card order identifier.
        </p>

        <Link
          href="/cards"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700"
        >
          Back to cards
        </Link>
      </div>
    </main>
  );
}

function CardOrderSuccessContent() {
  const searchParams =
    useSearchParams();

  const queryOrderId =
    searchParams
      .get("order")
      ?.trim() ?? "";

  const [
    storedOrder,
    setStoredOrder,
  ] =
    useState<StoredCardOrderResult | null>(
      null,
    );

  const [
    initialized,
    setInitialized,
  ] = useState(false);

  useEffect(() => {
    setStoredOrder(
      readStoredOrderResult(),
    );

    setInitialized(true);
  }, []);

  const orderId =
    useMemo(() => {
      if (queryOrderId) {
        return queryOrderId;
      }

      return (
        storedOrder?.id?.trim() ??
        ""
      );
    }, [
      queryOrderId,
      storedOrder,
    ]);

  const reference =
    storedOrder?.reference?.trim() ||
    orderId;

  const estimatedDelivery =
    storedOrder
      ?.estimatedDelivery
      ?.trim() ||
    "Delivery estimate will appear after approval.";

  const trackingHref =
    orderId
      ? `/cards/order-physical/track?order=${encodeURIComponent(
          orderId,
        )}`
      : "/cards";

  if (!initialized) {
    return <LoadingState />;
  }

  if (!orderId) {
    return (
      <MissingOrderState />
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-16">
      <div className="mx-auto max-w-2xl">
        <PhysicalCardOrderSuccess
          reference={
            reference
          }
          cardName="Novera Physical Card"
          estimatedDelivery={
            estimatedDelivery
          }
          trackingHref={
            trackingHref
          }
        />
      </div>
    </main>
  );
}

export default function CardOrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <LoadingState />
      }
    >
      <CardOrderSuccessContent />
    </Suspense>
  );
}