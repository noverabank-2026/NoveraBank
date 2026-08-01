"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import PhysicalCardOrderForm from "@/components/cards/order/physical-card-order-form";
import type { PhysicalCardProduct } from "@/components/cards/order/physical-card-product-card";
import type { PhysicalCardAccountOption } from "@/components/cards/order/physical-card-account-selector";
import type { ShippingMethodOption } from "@/components/cards/order/shipping-method-item";
import { useCardOrder } from "@/hooks/cards/use-card-order";
import type { PhysicalCardOrderFormValues } from "@/hooks/cards/use-card-order-form";

type BootstrapData = {
  products: PhysicalCardProduct[];
  accounts: PhysicalCardAccountOption[];
  shippingMethods: ShippingMethodOption[];
  initialValues?: Partial<PhysicalCardOrderFormValues>;
};

export default function OrderPhysicalCardPage() {
  const router = useRouter();
  const { createQuote, isQuoting, error } = useCardOrder();
  const [data, setData] = useState<BootstrapData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([
      fetch("/api/banking/cards/products", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/banking/cards/order-physical", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/banking/cards/order-physical/shipping-methods", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([productsResponse, orderResponse, shippingResponse]) => {
        if (!productsResponse.success || !orderResponse.success || !shippingResponse.success) {
          throw new Error("The card order form could not be loaded.");
        }

        setData({
          products: productsResponse.products,
          accounts: orderResponse.accounts,
          initialValues: orderResponse.initialValues,
          shippingMethods: shippingResponse.shippingMethods,
        });
      })
      .catch((reason: unknown) => {
        setLoadError(reason instanceof Error ? reason.message : "The card order form could not be loaded.");
      });
  }, []);

  async function handleSubmit(values: PhysicalCardOrderFormValues) {
    const quote = await createQuote(values);
    if (!quote) return;

    window.sessionStorage.setItem("novera-card-order-values", JSON.stringify(values));
    window.sessionStorage.setItem("novera-card-order-quote", JSON.stringify(quote));
    router.push("/cards/order-physical/review");
  }

  if (loadError) {
    return <main className="min-h-screen bg-slate-50 p-5"><p className="rounded-2xl bg-rose-50 p-4 text-rose-700">{loadError}</p></main>;
  }

  if (!data) {
    return <main className="min-h-screen animate-pulse bg-slate-50 p-5"><div className="h-96 rounded-3xl bg-slate-200" /></main>;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 pb-28 pt-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-950">Order a Physical Card</h1>
        <p className="mt-2 text-sm text-slate-500">Choose your card, account and secure delivery method.</p>

        <div className="mt-7">
          <PhysicalCardOrderForm
            products={data.products}
            accounts={data.accounts}
            shippingMethods={data.shippingMethods}
            initialValues={data.initialValues}
            submitting={isQuoting}
            serverError={error}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </main>
  );
}
