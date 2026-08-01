"use client";

import {
  useEffect,
  useState,
} from "react";
import {
  useRouter,
} from "next/navigation";

import PhysicalCardOrderReview from "@/components/cards/order/physical-card-order-review";
import {
  useCardOrder,
  type PhysicalCardOrderQuote,
} from "@/hooks/cards/use-card-order";
import type {
  PhysicalCardOrderFormValues,
} from "@/hooks/cards/use-card-order-form";

const CARD_ORDER_QUOTE_STORAGE_KEY =
  "novera-card-order-quote";

const CARD_ORDER_VALUES_STORAGE_KEY =
  "novera-card-order-values";

const CARD_ORDER_RESULT_STORAGE_KEY =
  "novera-card-order-result";

function readSessionStorageValue<T>(
  key: string,
): T | null {
  try {
    const storedValue =
      window.sessionStorage.getItem(key);

    if (!storedValue) {
      return null;
    }

    return JSON.parse(storedValue) as T;
  } catch {
    return null;
  }
}

function buildDeliveryAddress(
  values: PhysicalCardOrderFormValues,
): string {
  return [
    values.addressLine1,
    values.addressLine2,
    values.city,
    values.stateOrRegion,
    values.postalCode,
    values.countryCode,
  ]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(", ");
}

export default function ReviewPhysicalCardOrderPage() {
  const router = useRouter();

  const {
    confirmOrder,
    isConfirming,
    error,
  } = useCardOrder();

  const [quote, setQuote] =
    useState<PhysicalCardOrderQuote | null>(
      null,
    );

  const [values, setValues] =
    useState<PhysicalCardOrderFormValues | null>(
      null,
    );

  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    const storedQuote =
      readSessionStorageValue<PhysicalCardOrderQuote>(
        CARD_ORDER_QUOTE_STORAGE_KEY,
      );

    const storedValues =
      readSessionStorageValue<PhysicalCardOrderFormValues>(
        CARD_ORDER_VALUES_STORAGE_KEY,
      );

    if (!storedQuote || !storedValues) {
      router.replace(
        "/cards/order-physical",
      );

      return;
    }

    const quoteExpiration =
      new Date(
        storedQuote.expiresAt,
      ).getTime();

    if (
      !Number.isFinite(quoteExpiration) ||
      quoteExpiration <= Date.now()
    ) {
      window.sessionStorage.removeItem(
        CARD_ORDER_QUOTE_STORAGE_KEY,
      );

      window.sessionStorage.removeItem(
        CARD_ORDER_VALUES_STORAGE_KEY,
      );

      router.replace(
        "/cards/order-physical",
      );

      return;
    }

    setQuote(storedQuote);
    setValues(storedValues);
    setIsLoading(false);
  }, [router]);

  if (
    isLoading ||
    quote === null ||
    values === null
  ) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 pb-28 pt-8">
        <div className="mx-auto max-w-2xl animate-pulse">
          <div className="h-9 w-64 rounded-xl bg-slate-200" />

          <div className="mt-3 h-4 w-80 max-w-full rounded-lg bg-slate-200" />

          <div className="mt-7 h-96 rounded-3xl bg-slate-200" />
        </div>
      </main>
    );
  }

  /*
   * Ces constantes sont maintenant garanties comme non nulles.
   * TypeScript peut les utiliser sans erreur dans handleConfirm().
   */
  const activeQuote = quote;
  const activeValues = values;

  async function handleConfirm(): Promise<void> {
    const order = await confirmOrder(
      activeQuote.token,
    );

    if (!order) {
      return;
    }

    window.sessionStorage.setItem(
      CARD_ORDER_RESULT_STORAGE_KEY,
      JSON.stringify(order),
    );

    router.push(
      `/cards/order-physical/success?order=${encodeURIComponent(
        order.id,
      )}`,
    );
  }

  function handleBack(): void {
    router.back();
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 pb-28 pt-8">
      <div className="mx-auto max-w-2xl">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">
            Review Card Order
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Check your card and delivery
            information before confirming
            the request.
          </p>
        </header>

        <div className="mt-7">
          <PhysicalCardOrderReview
            summary={{
              cardName:
                "Novera Physical Card",

              accountName:
                activeValues.accountId,

              cardholderName:
                activeValues.cardholderName,

              deliveryAddress:
                buildDeliveryAddress(
                  activeValues,
                ),

              shippingMethod:
                activeValues.shippingMethodId,

              estimatedDelivery:
                activeQuote.estimatedDelivery,

              formattedCardFee:
                activeQuote.cardFee,

              formattedShippingFee:
                activeQuote.shippingFee,

              formattedTaxAmount:
                activeQuote.taxAmount,

              formattedTotalAmount:
                activeQuote.formattedTotalAmount,
            }}
            confirming={isConfirming}
            error={error}
            onBack={handleBack}
            onConfirm={handleConfirm}
          />
        </div>
      </div>
    </main>
  );
}