"use client";

import type {
  FormEvent,
} from "react";
import {
  Loader2,
  ShieldCheck,
} from "lucide-react";

import CardholderNameField from "@/components/cards/order/cardholder-name-field";
import DeliveryAddressForm from "@/components/cards/order/delivery-address-form";
import PhysicalCardAccountSelector, {
  type PhysicalCardAccountOption,
} from "@/components/cards/order/physical-card-account-selector";
import PhysicalCardTypeSelector from "@/components/cards/order/physical-card-type-selector";
import type {
  PhysicalCardProduct,
} from "@/components/cards/order/physical-card-product-card";
import ShippingMethodSelector from "@/components/cards/order/shipping-method-selector";
import type {
  ShippingMethodOption,
} from "@/components/cards/order/shipping-method-item";
import {
  useCardOrderForm,
  type PhysicalCardOrderFormValues,
} from "@/hooks/cards/use-card-order-form";

type PhysicalCardOrderFormProps = Readonly<{
  products: PhysicalCardProduct[];
  accounts: PhysicalCardAccountOption[];
  shippingMethods: ShippingMethodOption[];

  initialValues?: Partial<
    PhysicalCardOrderFormValues
  >;

  submitting?: boolean;
  serverError?: string | null;

  onSubmit: (
    values: PhysicalCardOrderFormValues,
  ) => Promise<void> | void;
}>;

export default function PhysicalCardOrderForm({
  products,
  accounts,
  shippingMethods,
  initialValues,
  submitting = false,
  serverError,
  onSubmit,
}: PhysicalCardOrderFormProps) {
  const {
    values,
    touched,
    errors,
    isValid,
    updateField,
    markTouched,
    markAllTouched,
  } = useCardOrderForm({
    initialValues,
  });

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (!isValid) {
      markAllTouched();
      return;
    }

    await onSubmit(values);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      noValidate
    >
      <PhysicalCardTypeSelector
        products={products}
        selectedProductId={
          values.productId
        }
        disabled={submitting}
        onSelect={(productId) =>
          updateField(
            "productId",
            productId,
          )
        }
      />

      {touched.productId &&
      errors.productId ? (
        <p className="text-xs font-medium text-rose-600">
          {errors.productId}
        </p>
      ) : null}

      <PhysicalCardAccountSelector
        accounts={accounts}
        selectedAccountId={
          values.accountId
        }
        disabled={submitting}
        onSelect={(accountId) =>
          updateField(
            "accountId",
            accountId,
          )
        }
      />

      {touched.accountId &&
      errors.accountId ? (
        <p className="text-xs font-medium text-rose-600">
          {errors.accountId}
        </p>
      ) : null}

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <CardholderNameField
          value={
            values.cardholderName
          }
          error={
            touched.cardholderName
              ? errors.cardholderName
              : null
          }
          disabled={submitting}
          onChange={(value) =>
            updateField(
              "cardholderName",
              value,
            )
          }
          onBlur={() =>
            markTouched(
              "cardholderName",
            )
          }
        />
      </section>

      <DeliveryAddressForm
        values={{
          addressLine1:
            values.addressLine1,
          addressLine2:
            values.addressLine2,
          city: values.city,
          stateOrRegion:
            values.stateOrRegion,
          postalCode:
            values.postalCode,
          countryCode:
            values.countryCode,
          phone: values.phone,
        }}
        errors={{
          addressLine1:
            touched.addressLine1
              ? errors.addressLine1
              : undefined,

          addressLine2:
            touched.addressLine2
              ? errors.addressLine2
              : undefined,

          city:
            touched.city
              ? errors.city
              : undefined,

          stateOrRegion:
            touched.stateOrRegion
              ? errors.stateOrRegion
              : undefined,

          postalCode:
            touched.postalCode
              ? errors.postalCode
              : undefined,

          countryCode:
            touched.countryCode
              ? errors.countryCode
              : undefined,

          phone:
            touched.phone
              ? errors.phone
              : undefined,
        }}
        disabled={submitting}
        onBlur={markTouched}
        onChange={(key, value) =>
          updateField(
            key,
            value,
          )
        }
      />

      <ShippingMethodSelector
        methods={shippingMethods}
        selectedMethodId={
          values.shippingMethodId
        }
        disabled={submitting}
        onSelect={(
          shippingMethodId,
        ) =>
          updateField(
            "shippingMethodId",
            shippingMethodId,
          )
        }
      />

      {touched.shippingMethodId &&
      errors.shippingMethodId ? (
        <p className="text-xs font-medium text-rose-600">
          {errors.shippingMethodId}
        </p>
      ) : null}

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-violet-200">
        <input
          type="checkbox"
          checked={
            values.termsAccepted
          }
          disabled={submitting}
          onBlur={() =>
            markTouched(
              "termsAccepted",
            )
          }
          onChange={(event) =>
            updateField(
              "termsAccepted",
              event.target.checked,
            )
          }
          className="mt-1 size-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
        />

        <span className="text-sm leading-6 text-slate-600">
          I confirm that the delivery
          information is correct and I
          accept the physical card terms.
        </span>
      </label>

      {touched.termsAccepted &&
      errors.termsAccepted ? (
        <p className="text-xs font-medium text-rose-600">
          {errors.termsAccepted}
        </p>
      ) : null}

      {serverError ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {serverError}
        </div>
      ) : null}

      <div className="flex gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-800">
        <ShieldCheck
          className="mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />

        <p className="text-xs leading-5">
          Your delivery and account
          information is protected and
          will only be used to process
          your card request.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-base font-bold text-white shadow-lg transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? (
          <Loader2
            className="size-5 animate-spin"
            aria-hidden="true"
          />
        ) : null}

        Review order
      </button>
    </form>
  );
}